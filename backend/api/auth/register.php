
<?php

require_once __DIR__ . '/../../config/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, 'Method not allowed.', [], 405);
}

$input = json_decode(file_get_contents('php://input'), true);

if (!is_array($input)) {
    sendResponse(false, 'Invalid request data.', [], 400);
}

$fullName = trim($input['full_name'] ?? '');
$username = trim($input['username'] ?? '');
$email = trim($input['email'] ?? '');
$password = $input['password'] ?? '';

if ($fullName === '' || $username === '' ||
    $email === '' || $password === '') {
    sendResponse(false, 'All required fields must be filled.', [], 422);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    sendResponse(false, 'Invalid email address.', [], 422);
}

if (strlen($password) < 8) {
    sendResponse(false, 'Password must be at least 8 characters.', [], 422);
}

try {
    $conn = getDatabase();

    $check = $conn->prepare(
        'SELECT id FROM users WHERE username = ? OR email = ? LIMIT 1'
    );

    $check->execute([$username, $email]);

    if ($check->fetch()) {
        sendResponse(false, 'Username or email already exists.', [], 409);
    }

    $passwordHash = password_hash($password, PASSWORD_DEFAULT);

    $stmt = $conn->prepare(
        'INSERT INTO users
        (full_name, username, email, password_hash)
        VALUES (?, ?, ?, ?)'
    );

    $stmt->execute([
        $fullName,
        $username,
        $email,
        $passwordHash
    ]);

    sendResponse(
        true,
        'Account registered successfully!',
        ['user_id' => (int) $conn->lastInsertId()],
        201
    );

} catch (PDOException $e) {
    error_log($e->getMessage());

    sendResponse(false, 'Registration failed.', [], 500);
}
