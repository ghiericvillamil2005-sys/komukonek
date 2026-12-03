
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
            ar.id,
            ar.title,
            ar.description,
            ar.location,
            ar.urgency,
            ar.status,
            ar.created_at,
            s.skill_name,
            volunteer.id AS volunteer_id,
            volunteer.full_name AS volunteer_name
         FROM assistance_requests ar
         LEFT JOIN skills s
            ON s.id = ar.skill_id
         LEFT JOIN users volunteer
            ON volunteer.id = ar.assigned_to
         WHERE ar.requester_id = :user_id
         ORDER BY ar.created_at DESC"
    );

    $stmt->execute([
        'user_id' => $userId
    ]);

    $requests = $stmt->fetchAll();

    sendResponse(
        true,
        'Your assistance requests retrieved successfully.',
        ['requests' => $requests]
    );

} catch (Throwable $e) {
    error_log($e->getMessage());

    sendResponse(
        false,
        'Unable to retrieve your assistance requests.',
        [],
        500
    );
}
