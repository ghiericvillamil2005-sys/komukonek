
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

    $trainingId = (int) ($input['training_id'] ?? 0);
    $userId = (int) $_SESSION['user_id'];

    if ($trainingId <= 0) {
        sendResponse(false, 'Invalid training program.', [], 422);
    }

    $conn->beginTransaction();

    // Get training details and trainer ID.
    $stmt = $conn->prepare(
        "SELECT id, trainer_id, title, capacity, status
         FROM trainings
         WHERE id = :id
         LIMIT 1
         FOR UPDATE"
    );

    $stmt->execute(['id' => $trainingId]);
    $training = $stmt->fetch();

    if (!$training) {
        $conn->rollBack();
        sendResponse(false, 'Training program not found.', [], 404);
    }

    if ($training['status'] !== 'Upcoming') {
        $conn->rollBack();
        sendResponse(false, 'This training is not accepting registrations.', [], 409);
    }

    // Check duplicate registration.
    $check = $conn->prepare(
        "SELECT id
         FROM training_participants
         WHERE training_id = :training_id
         AND user_id = :user_id
         LIMIT 1"
    );

    $check->execute([
        'training_id' => $trainingId,
        'user_id' => $userId
    ]);

    if ($check->fetch()) {
        $conn->rollBack();
        sendResponse(false, 'You are already registered for this training.', [], 409);
    }

    // Check available capacity.
    if ($training['capacity'] !== null) {
        $count = $conn->prepare(
            "SELECT COUNT(*) AS total
             FROM training_participants
             WHERE training_id = :training_id
             AND enrollment_status = 'Registered'"
        );

        $count->execute(['training_id' => $trainingId]);
        $registered = (int) $count->fetch()['total'];

        if ($registered >= (int) $training['capacity']) {
            $conn->rollBack();
            sendResponse(false, 'Sorry, this training program is already full.', [], 409);
        }
    }

    // Register participant.
    $insert = $conn->prepare(
        "INSERT INTO training_participants
            (training_id, user_id, enrollment_status)
         VALUES
            (:training_id, :user_id, 'Registered')"
    );

    $insert->execute([
        'training_id' => $trainingId,
        'user_id' => $userId
    ]);

    // Get participant's name.
    $userStmt = $conn->prepare(
        "SELECT full_name FROM users WHERE id = :user_id LIMIT 1"
    );

    $userStmt->execute(['user_id' => $userId]);
    $participant = $userStmt->fetch();

    // Notify the trainer.
    $trainerId = (int) $training['trainer_id'];

    if ($trainerId > 0 && $trainerId !== $userId) {
        $notification = $conn->prepare(
            "INSERT INTO notifications
                (user_id, title, message, type, is_read)
             VALUES
                (:user_id, :title, :message, 'training', 0)"
        );

        $notification->execute([
            'user_id' => $trainerId,
            'title' => 'New Training Registration',
            'message' => ($participant['full_name'] ?? 'A member')
                . ' registered for your training program: '
                . $training['title']
        ]);
    }

    $conn->commit();

    sendResponse(
        true,
        'You have successfully registered for this training!',
        ['training_id' => $trainingId]
    );

} catch (Throwable $e) {

    if (isset($conn) && $conn->inTransaction()) {
        $conn->rollBack();
    }

    error_log($e->getMessage());

    sendResponse(
        false,
        'Unable to register for this training program.',
        [],
        500
    );
}
