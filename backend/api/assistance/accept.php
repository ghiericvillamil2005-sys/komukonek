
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

    if (!is_array($input)) {
        sendResponse(false, 'Invalid request data.', [], 400);
    }

    $requestId = (int) ($input['request_id'] ?? 0);
    $userId = (int) $_SESSION['user_id'];

    if ($requestId <= 0) {
        sendResponse(false, 'Invalid assistance request.', [], 422);
    }

    $conn->beginTransaction();

    // Find and lock the assistance request.
    $check = $conn->prepare(
        "SELECT id, requester_id, title, status
         FROM assistance_requests
         WHERE id = :id
         LIMIT 1
         FOR UPDATE"
    );

    $check->execute(['id' => $requestId]);

    $request = $check->fetch();

    if (!$request) {
        $conn->rollBack();
        sendResponse(false, 'Assistance request not found.', [], 404);
    }

    // Prevent users from accepting their own requests.
    if ((int) $request['requester_id'] === $userId) {
        $conn->rollBack();

        sendResponse(
            false,
            'You cannot volunteer for your own request.',
            [],
            403
        );
    }

    if ($request['status'] !== 'Pending') {
        $conn->rollBack();

        sendResponse(
            false,
            'This request is no longer available.',
            [],
            409
        );
    }

    // Assign the volunteer and update the status.
    $stmt = $conn->prepare(
        "UPDATE assistance_requests
         SET assigned_to = :assigned_to,
             status = 'Matched'
         WHERE id = :id
         AND status = 'Pending'
         AND assigned_to IS NULL"
    );

    $stmt->execute([
        'assigned_to' => $userId,
        'id' => $requestId
    ]);

    if ($stmt->rowCount() === 0) {
        $conn->rollBack();

        sendResponse(
            false,
            'This request has already been accepted.',
            [],
            409
        );
    }

    // Get the volunteer's name.
    $userStmt = $conn->prepare(
        "SELECT full_name
         FROM users
         WHERE id = :user_id
         LIMIT 1"
    );

    $userStmt->execute(['user_id' => $userId]);
    $volunteer = $userStmt->fetch();

    // Notify the person who created the request.
    $notification = $conn->prepare(
        "INSERT INTO notifications
            (user_id, title, message, type, is_read)
         VALUES
            (:user_id, :title, :message, 'assistance', 0)"
    );

    $notification->execute([
        'user_id' => (int) $request['requester_id'],
        'title' => 'Your Assistance Request Has Been Accepted!',
        'message' => ($volunteer['full_name'] ?? 'A volunteer')
            . ' has accepted your assistance request: '
            . $request['title']
    ]);

    $conn->commit();

    sendResponse(
        true,
        'You have successfully volunteered for this request!',
        ['request_id' => $requestId]
    );

} catch (Throwable $e) {

    if (isset($conn) && $conn->inTransaction()) {
        $conn->rollBack();
    }

    error_log($e->getMessage());

    sendResponse(
        false,
        'Unable to accept this assistance request.',
        [],
        500
    );
}
