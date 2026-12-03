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

    $stmt = $conn->prepare(
        "SELECT
            t.id,
            t.title,
            t.description,
            t.venue,
            t.start_date,
            t.end_date,
            t.capacity,
            t.status,
            t.created_at,
            u.id AS trainer_id,
            u.full_name AS trainer_name,
            s.skill_name
         FROM trainings t
         LEFT JOIN users u ON u.id = t.trainer_id
         LEFT JOIN skills s ON s.id = t.skill_id
         WHERE t.status IN ('Upcoming', 'Ongoing')
         ORDER BY t.start_date ASC"
    );

    $stmt->execute();
    $trainings = $stmt->fetchAll();

    sendResponse(
        true,
        'Training programs retrieved successfully.',
        ['trainings' => $trainings]
    );

} catch (Throwable $e) {
    error_log($e->getMessage());

    sendResponse(
        false,
        'Unable to retrieve training programs.',
        [],
        500
    );
}