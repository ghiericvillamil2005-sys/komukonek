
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
            title,
            message,
            type,
            is_read,
            created_at
         FROM notifications
         WHERE user_id = :user_id
         ORDER BY created_at DESC"
    );

    $stmt->execute([
        'user_id' => $userId
    ]);

    $notifications = $stmt->fetchAll();

    $unreadCount = 0;

    foreach ($notifications as $notification) {
        if ((int) $notification['is_read'] === 0) {
            $unreadCount++;
        }
    }

    sendResponse(
        true,
        'Notifications retrieved successfully.',
        [
            'notifications' => $notifications,
            'unread_count' => $unreadCount
        ]
    );

} catch (Throwable $e) {

    error_log($e->getMessage());

    sendResponse(
        false,
        'Unable to retrieve notifications.',
        [],
        500
    );
}
