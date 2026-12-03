
<?php

require_once __DIR__ . '/../../config/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, 'Method not allowed.', [], 405);
}

if (empty($_SESSION['user_id'])) {
    sendResponse(false, 'You are not logged in.', [], 401);
}

// Clear session data
$_SESSION = [];

// Remove session cookie
if (ini_get('session.use_cookies')) {
    $params = session_get_cookie_params();

    setcookie(
        session_name(),
        '',
        time() - 42000,
        $params['path'],
        $params['domain'],
        $params['secure'],
        $params['httponly']
    );
}

// Destroy session
session_destroy();

sendResponse(true, 'You have logged out successfully.');
