<?php
/**
 * GET  /api/customers.php?search=go&page=1&limit=20&searchMode=contains
 * POST /api/customers.php   {"search":"go","page":1,"limit":20,"searchMode":"contains"}
 *
 * Plain PHP 8.1+ with PDO (MySQL). Returns the standard SearchSelect response.
 * Set DB_DSN, DB_USER and DB_PASS in the server environment, never in this file.
 */
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

const MAX_LIMIT  = 100;
const MAX_SEARCH = 100;
const MODES      = ['startsWith', 'contains', 'endsWith'];

function respond(int $status, array $body): never
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

function fail(int $status, string $message, array $errors = []): never
{
    respond($status, ['success' => false, 'message' => $message] + ($errors ? ['errors' => $errors] : []));
}

// Authentication: replace with your session or token check.
// if (empty($_SESSION['user_id'])) fail(401, 'Sign in again to search.');

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input') ?: '{}', true);
    if (!is_array($input)) fail(400, 'The request body is not valid JSON.');
} elseif ($method === 'GET') {
    $input = $_GET;
} else {
    fail(405, 'Use GET or POST.');
}

// 1. Validate.
$search     = trim(preg_replace('/\s+/u', ' ', (string)($input['search'] ?? '')));
$page       = filter_var($input['page'] ?? 1, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
$limit      = filter_var($input['limit'] ?? 20, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => MAX_LIMIT]]);
$searchMode = (string)($input['searchMode'] ?? 'contains');

$errors = [];
if (mb_strlen($search) > MAX_SEARCH)      $errors['search'][]     = 'Search may be at most ' . MAX_SEARCH . ' characters.';
if ($page === false)                      $errors['page'][]       = 'Page must be a whole number from 1.';
if ($limit === false)                     $errors['limit'][]      = 'Limit must be a whole number from 1 to ' . MAX_LIMIT . '.';
if (!in_array($searchMode, MODES, true))  $errors['searchMode'][] = 'Search mode must be startsWith, contains or endsWith.';
if ($errors) fail(422, 'The search request is not valid.', $errors);

// 2. Build the LIKE pattern. Escape the LIKE wildcards in the user's text, then
//    add our own. The value is bound as a parameter, never concatenated into SQL.
$escaped = addcslashes($search, '\\%_');
$pattern = match ($searchMode) {
    'startsWith' => $escaped . '%',
    'endsWith'   => '%' . $escaped,
    default      => '%' . $escaped . '%',
};

try {
    $pdo = new PDO(getenv('DB_DSN') ?: '', getenv('DB_USER') ?: '', getenv('DB_PASS') ?: '', [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);

    // Case-insensitive with the usual *_ci collations.
    $where = $search === '' ? '' : "WHERE name LIKE :pattern ESCAPE '\\\\'";

    $count = $pdo->prepare("SELECT COUNT(*) FROM customers $where");
    if ($search !== '') $count->bindValue(':pattern', $pattern);
    $count->execute();
    $total = (int)$count->fetchColumn();

    // 3. Paginate.
    $offset = ($page - 1) * $limit;
    $rows = $pdo->prepare("SELECT id, name, email, phone, city, company FROM customers $where ORDER BY name ASC, id ASC LIMIT :limit OFFSET :offset");
    if ($search !== '') $rows->bindValue(':pattern', $pattern);
    $rows->bindValue(':limit', $limit, PDO::PARAM_INT);
    $rows->bindValue(':offset', $offset, PDO::PARAM_INT);
    $rows->execute();
    $data = $rows->fetchAll();
} catch (Throwable $e) {
    error_log('Customer search failed: ' . $e->getMessage()); // log details, never send them
    fail(500, 'Unable to fetch customers.');
}

$lastPage = max(1, (int)ceil($total / $limit));

// 4. Standard response.
respond(200, [
    'success'    => true,
    'data'       => $data,
    'pagination' => [
        'currentPage' => $page,
        'perPage'     => $limit,
        'total'       => $total,
        'lastPage'    => $lastPage,
        'hasMore'     => $page < $lastPage,
    ],
    'meta' => ['search' => $search, 'searchMode' => $searchMode],
]);
