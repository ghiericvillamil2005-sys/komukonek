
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

    $userId = (int) $_SESSION['user_id'];

    $stmt = $conn->prepare(
        "UPDATE notifications
         SET is_read = 1
         WHERE user_id = :user_id
         AND is_read = 0"
    );

    $stmt->execute([
        'user_id' => $userId
    ]);

    sendResponse(
        true,
        'All notifications marked as read successfully.',
        [
            'updated_count' => $stmt->rowCount()
        ]
    );

} catch (Throwable $e) {

    error_log($e->getMessage());

    sendResponse(
        false,
        'Unable to mark all notifications as read.',
        [],
        500
    );
}
