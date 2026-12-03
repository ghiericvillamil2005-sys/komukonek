
<?php

require_once __DIR__ . '/../../config/bootstrap.php';

if (empty($_SESSION['user_id'])) {
    sendResponse(false, 'Authentication required.', [], 401);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, 'Method not allowed.', [], 405);
}

try {
    $conn = getDatabase();

    $input = json_decode(file_get_contents('php://input'), true);

    $notificationId = (int) ($input['notification_id'] ?? 0);
    $userId = (int) $_SESSION['user_id'];

    if ($notificationId <= 0) {
        sendResponse(false, 'Invalid notification.', [], 422);
    }

    $stmt = $conn->prepare(
        "UPDATE notifications
         SET is_read = 1
         WHERE id = :notification_id
         AND user_id = :user_id"
    );

    $stmt->execute([
        'notification_id' => $notificationId,
        'user_id' => $userId
    ]);

    if ($stmt->rowCount() === 0) {
        sendResponse(
            false,
            'Notification not found or already marked as read.',
            [],
            404
        );
    }

    sendResponse(
        true,
        'Notification marked as read successfully.'
    );

} catch (Throwable $e) {

    error_log($e->getMessage());

    sendResponse(
        false,
        'Unable to update notification.',
        [],
        500
    );
}
