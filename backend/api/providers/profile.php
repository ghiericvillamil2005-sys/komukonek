
<?php

require_once __DIR__ . '/../../config/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse(false, 'Method not allowed.', [], 405);
}

// Get provider ID from the URL.
$providerId = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);

if (!$providerId || $providerId < 1) {
    sendResponse(false, 'Valid provider ID is required.', [], 422);
}

try {
    $conn = getDatabase();

    // Retrieve provider information.
    $providerQuery = $conn->prepare(
        "SELECT
            id,
            full_name,
            username,
            profile_photo,
            bio,
            barangay,
            city,
            availability,
            created_at
         FROM users
         WHERE id = :id
         AND status = 'active'
         LIMIT 1"
    );

    $providerQuery->execute(['id' => $providerId]);

    $provider = $providerQuery->fetch();

    if (!$provider) {
        sendResponse(false, 'Provider not found.', [], 404);
    }

    // Retrieve all skills offered by this provider.
    $skillsQuery = $conn->prepare(
        "SELECT
            s.id,
            s.skill_name,
            s.category,
            us.proficiency,
            us.experience_years,
            us.description
         FROM user_skills us
         INNER JOIN skills s
            ON s.id = us.skill_id
         WHERE us.user_id = :user_id
         ORDER BY s.skill_name ASC"
    );

    $skillsQuery->execute(['user_id' => $providerId]);

    $skills = $skillsQuery->fetchAll();

    sendResponse(
        true,
        'Provider profile retrieved successfully.',
        [
            'provider' => $provider,
            'skills' => $skills
        ]
    );

} catch (PDOException $e) {
    error_log($e->getMessage());

    sendResponse(
        false,
        'Unable to retrieve provider profile.',
        [],
        500
    );
}
