
<?php

require_once __DIR__ . '/../../config/bootstrap.php';

// Only logged-in users can access this API
if (empty($_SESSION['user_id'])) {
    sendResponse(false, 'Authentication required.', [], 401);
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse(false, 'Method not allowed.', [], 405);
}

try {
    $conn = getDatabase();

    $userId = (int) $_SESSION['user_id'];

    // Count user's skills
    $skillsQuery = $conn->prepare(
        "SELECT COUNT(*)
         FROM user_skills
         WHERE user_id = :user_id"
    );

    $skillsQuery->execute(['user_id' => $userId]);
    $totalSkills = (int) $skillsQuery->fetchColumn();

    // Count user's assistance requests
    $requestsQuery = $conn->prepare(
        "SELECT COUNT(*)
         FROM assistance_requests
         WHERE requester_id = :user_id"
    );

    $requestsQuery->execute(['user_id' => $userId]);
    $totalRequests = (int) $requestsQuery->fetchColumn();

    // Count user's enrolled training programs
    $trainingsQuery = $conn->prepare(
        "SELECT COUNT(*)
         FROM training_participants
         WHERE user_id = :user_id
         AND enrollment_status != 'Cancelled'"
    );

    $trainingsQuery->execute(['user_id' => $userId]);
    $totalTrainings = (int) $trainingsQuery->fetchColumn();

    sendResponse(
        true,
        'Dashboard statistics retrieved successfully.',
        [
            'total_skills' => $totalSkills,
            'total_requests' => $totalRequests,
            'total_trainings' => $totalTrainings
        ]
    );

} catch (PDOException $e) {
    error_log($e->getMessage());

    sendResponse(
        false,
        'Unable to retrieve dashboard statistics.',
        [],
        500
    );
}
