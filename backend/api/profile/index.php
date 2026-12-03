
<?php

require_once __DIR__ . '/../../config/bootstrap.php';

if (empty($_SESSION['user_id'])) {
    sendResponse(false, 'Authentication required.', [], 401);
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse(false, 'Method not allowed.', [], 405);
}

try {
    $conn = getDatabase();

    $userId = (int) $_SESSION['user_id'];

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
            latitude,
            longitude,
            availability,
            status,
            created_at
         FROM users
         WHERE id = :user_id
         LIMIT 1"
    );

    $stmt->execute(['user_id' => $userId]);

    $user = $stmt->fetch();

    if (!$user) {
        sendResponse(false, 'User profile not found.', [], 404);
    }

    sendResponse(
        true,
        'Profile retrieved successfully.',
        ['user' => $user]
    );

} catch (Throwable $e) {
    error_log($e->getMessage());

    sendResponse(
        false,
        'Unable to retrieve your profile.',
        [],
        500
    );
}
