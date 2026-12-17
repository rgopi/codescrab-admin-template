<?php
/**
 * Laravel 10+ controller for SearchSelect.
 *
 * routes/api.php:
 *   Route::middleware(['auth:sanctum', 'throttle:60,1'])->group(function () {
 *       Route::match(['get', 'post'], '/customers', [CustomerSearchController::class, 'index']);
 *   });
 *
 * Returns the same JSON shape as the Core PHP and Express examples.
 */

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Throwable;

class CustomerSearchController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        // 1. Validate. A 422 uses the standard error shape instead of Laravel's default.
        $validator = Validator::make($request->all(), [
            'search'     => ['nullable', 'string', 'max:100'],
            'page'       => ['nullable', 'integer', 'min:1'],
            'limit'      => ['nullable', 'integer', 'min:1', 'max:100'],
            'searchMode' => ['nullable', 'in:startsWith,contains,endsWith'],
        ]);
        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'The search request is not valid.',
                'errors'  => $validator->errors()->toArray(),
            ], 422);
        }

        $search     = trim(preg_replace('/\s+/u', ' ', (string) $request->input('search', '')));
        $page       = (int) $request->input('page', 1);
        $limit      = (int) $request->input('limit', 20);
        $searchMode = $request->input('searchMode', 'contains');

        // 2. LIKE pattern with the user's wildcards escaped. Query Builder binds the value.
        $escaped = addcslashes($search, '\\%_');
        $pattern = match ($searchMode) {
            'startsWith' => $escaped . '%',
            'endsWith'   => '%' . $escaped,
            default      => '%' . $escaped . '%',
        };

        try {
            // 3. Paginate. Eloquent works the same: Customer::query()->select(...)->when(...)->paginate(...).
            $paginator = DB::table('customers')
                ->select(['id', 'name', 'email', 'phone', 'city', 'company'])
                ->when($search !== '', fn ($q) => $q->whereRaw("name LIKE ? ESCAPE '\\\\'", [$pattern]))
                ->orderBy('name')
                ->orderBy('id')
                ->paginate($limit, ['*'], 'page', $page);
        } catch (Throwable $e) {
            Log::error('Customer search failed', ['exception' => $e]);
            return response()->json(['success' => false, 'message' => 'Unable to fetch customers.'], 500);
        }

        // 4. Standard response.
        return response()->json([
            'success'    => true,
            'data'       => $paginator->items(),
            'pagination' => [
                'currentPage' => $paginator->currentPage(),
                'perPage'     => $paginator->perPage(),
                'total'       => $paginator->total(),
                'lastPage'    => $paginator->lastPage(),
                'hasMore'     => $paginator->hasMorePages(),
            ],
            'meta' => ['search' => $search, 'searchMode' => $searchMode],
        ]);
    }
}
