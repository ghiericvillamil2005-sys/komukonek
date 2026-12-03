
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

    $search = trim($_GET['search'] ?? '');

    $sql = "
        SELECT
            id,
            full_name,
            username,
            role,
            profile_photo,
            bio,
            barangay,
            city,
            availability,
            created_at
        FROM users
        WHERE status = 'active'
        AND id != :user_id
    ";

    $params = [
        'user_id' => (int) $_SESSION['user_id']
    ];

    if ($search !== '') {
        $sql .= "
            AND (
                full_name LIKE :search_name
                OR username LIKE :search_username
                OR barangay LIKE :search_barangay
                OR city LIKE :search_city
                OR role LIKE :search_role
            )
        ";

        $searchTerm = '%' . $search . '%';

        $params['search_name'] = $searchTerm;
        $params['search_username'] = $searchTerm;
        $params['search_barangay'] = $searchTerm;
        $params['search_city'] = $searchTerm;
        $params['search_role'] = $searchTerm;
    }

    $sql .= " ORDER BY full_name ASC";

    $stmt = $conn->prepare($sql);
    $stmt->execute($params);

    $members = $stmt->fetchAll();

    sendResponse(
        true,
        'Community members retrieved successfully.',
        ['members' => $members]
    );

} catch (Throwable $e) {

    error_log($e->getMessage());

    sendResponse(
        false,
        'Unable to retrieve community members.',
        [],
        500
    );
}
