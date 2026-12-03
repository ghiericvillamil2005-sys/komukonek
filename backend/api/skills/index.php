
<?php

require_once __DIR__ . '/../../config/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse(false, 'Method not allowed.', [], 405);
}

try {
    $conn = getDatabase();

    $stmt = $conn->prepare(
        "SELECT
            s.id,
            s.skill_name,
            s.category,
            s.description,
            us.id AS user_skill_id,
            us.user_id,
            us.proficiency,
            us.experience_years,
            us.description AS provider_description,
            u.full_name AS provider_name,
            u.barangay,
            u.city
         FROM skills s
         INNER JOIN user_skills us
            ON us.skill_id = s.id
         INNER JOIN users u
            ON u.id = us.user_id
         WHERE u.status = 'active'
         ORDER BY s.skill_name ASC, u.full_name ASC"
    );

    $stmt->execute();

    $skills = $stmt->fetchAll();

    sendResponse(
        true,
        'Community skills and providers retrieved successfully.',
        ['skills' => $skills]
    );

} catch (PDOException $e) {
    error_log($e->getMessage());

    sendResponse(
        false,
        'Unable to retrieve community skills.',
        [],
        500
    );
}
