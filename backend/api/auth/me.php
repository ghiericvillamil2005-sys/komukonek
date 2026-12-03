
<?php

require_once __DIR__ . '/../../config/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse(false, 'Method not allowed.', [], 405);
}

if (empty($_SESSION['user_id'])) {
    sendResponse(false, 'You are not logged in.', [], 401);
}

try {
    $conn = getDatabase();

    $stmt = $conn->prepare(
        "SELECT
            id,
            full_name,
            username,
            email,
            role,
            phone,
            profile_photo,
            bio,
            address,
            barangay,
            city,
            status,
            created_at
         FROM users
         WHERE id = :id
         LIMIT 1"
    );

    $stmt->execute([
        'id' => $_SESSION['user_id']
    ]);

    $user = $stmt->fetch();

    if (!$user || $user['status'] !== 'active') {
        $_SESSION = [];
        session_destroy();

        sendResponse(false, 'Account not found or inactive.', [], 401);
    }

    sendResponse(
        true,
        'User authenticated successfully.',
        ['user' => $user]
    );

} catch (PDOException $e) {
    error_log($e->getMessage());

    sendResponse(false, 'Unable to retrieve user information.', [], 500);
}
