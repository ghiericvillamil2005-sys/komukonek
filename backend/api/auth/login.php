
<?php

require_once __DIR__ . '/../../config/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, 'Method not allowed.', [], 405);
}

$input = json_decode(file_get_contents('php://input'), true);

if (!is_array($input)) {
    sendResponse(false, 'Invalid request data.', [], 400);
}

$identifier = trim($input['identifier'] ?? '');
$password = $input['password'] ?? '';

if ($identifier === '' || $password === '') {
    sendResponse(false, 'Username/email and password are required.', [], 422);
}

try {
    $conn = getDatabase();

    $stmt = $conn->prepare(
        "SELECT id, full_name, username, email, password_hash, role, status
         FROM users
         WHERE username = :username OR email = :email
         LIMIT 1"
    );

    $stmt->execute([
        'username' => $identifier,
        'email' => $identifier
    ]);

    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        sendResponse(false, 'Invalid username/email or password.', [], 401);
    }

    if ($user['status'] !== 'active') {
        sendResponse(false, 'Your account is not active.', [], 403);
    }

    session_regenerate_id(true);

    $_SESSION['user_id'] = (int) $user['id'];

    unset($user['password_hash']);

    sendResponse(true, 'Login successful!', ['user' => $user]);

} catch (PDOException $e) {
    error_log($e->getMessage());

    sendResponse(false, 'Login failed. Please try again.', [], 500);
}
