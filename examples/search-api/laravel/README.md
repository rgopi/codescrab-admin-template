# Laravel example

1. Copy `CustomerSearchController.php` to `app/Http/Controllers/Api/`.
2. Add the route shown at the top of the file to `routes/api.php`.
3. Unauthenticated requests get Laravel's 401; make it match the standard shape in `bootstrap/app.php` (Laravel 11):

```php
->withExceptions(function (Exceptions $exceptions) {
    $exceptions->render(fn (AuthenticationException $e, Request $r) =>
        response()->json(['success' => false, 'message' => 'Sign in again to search.'], 401));
    $exceptions->render(fn (ThrottleRequestsException $e, Request $r) =>
        response()->json(['success' => false, 'message' => 'Too many searches. Wait a moment and try again.'], 429));
})
```

For Sanctum SPA cookies, pass `credentials: 'include'` in the SearchSelect `api` config.
