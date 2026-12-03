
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
            tp.id AS registration_id,
            tp.enrollment_status,
            tp.enrolled_at,
            t.id AS training_id,
            t.title,
            t.description,
            t.venue,
            t.start_date,
            t.end_date,
            t.capacity,
            t.status AS training_status,
            s.skill_name,
            u.full_name AS trainer_name
         FROM training_participants tp
         INNER JOIN trainings t
            ON t.id = tp.training_id
         LEFT JOIN skills s
            ON s.id = t.skill_id
         LEFT JOIN users u
            ON u.id = t.trainer_id
         WHERE tp.user_id = :user_id
         ORDER BY t.start_date ASC"
    );

    $stmt->execute([
        'user_id' => $userId
    ]);

    $trainings = $stmt->fetchAll();

    sendResponse(
        true,
        'Your registered trainings retrieved successfully.',
        ['trainings' => $trainings]
    );

} catch (Throwable $e) {

    error_log($e->getMessage());

    sendResponse(
        false,
        'Unable to retrieve your registered trainings.',
        [],
        500
    );
}
