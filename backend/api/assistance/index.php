
<?php

require_once __DIR__ . '/../../config/bootstrap.php';

if (empty($_SESSION['user_id'])) {
    sendResponse(false, 'Authentication required.', [], 401);
}

$conn = null;

try {
    $conn = getDatabase();

    // GET: Retrieve assistance requests.
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {

        $stmt = $conn->prepare(
            "SELECT
                ar.id,
                ar.requester_id,
                ar.assigned_to,
                ar.skill_id,
                ar.title,
                ar.description,
                ar.location,
                ar.urgency,
                ar.status,
                ar.created_at,
                u.full_name AS requester_name,
                s.skill_name
             FROM assistance_requests ar
             INNER JOIN users u
                ON u.id = ar.requester_id
             LEFT JOIN skills s
                ON s.id = ar.skill_id
             ORDER BY ar.created_at DESC"
        );

        $stmt->execute();

        sendResponse(
            true,
            'Assistance requests retrieved successfully.',
            ['requests' => $stmt->fetchAll()]
        );
    }

    // POST: Create a new assistance request.
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {

        $input = json_decode(file_get_contents('php://input'), true);

        if (!is_array($input)) {
            sendResponse(false, 'Invalid request data.', [], 400);
        }

        $title = trim($input['title'] ?? '');
        $description = trim($input['description'] ?? '');
        $location = trim($input['location'] ?? '');
        $skillId = !empty($input['skill_id'])
            ? (int) $input['skill_id']
            : null;
        $urgency = trim($input['urgency'] ?? 'Medium');

        if ($title === '' || $description === '' || $location === '') {
            sendResponse(
                false,
                'Title, description, and location are required.',
                [],
                422
            );
        }

        if (!in_array($urgency, ['Low', 'Medium', 'High'], true)) {
            sendResponse(false, 'Invalid urgency level.', [], 422);
        }

        if ($skillId !== null) {
            $checkSkill = $conn->prepare(
                "SELECT id FROM skills WHERE id = :id LIMIT 1"
            );

            $checkSkill->execute(['id' => $skillId]);

            if (!$checkSkill->fetch()) {
                sendResponse(false, 'Selected skill was not found.', [], 422);
            }
        }

        $stmt = $conn->prepare(
            "INSERT INTO assistance_requests
                (requester_id, skill_id, title, description, location, urgency, status)
             VALUES
                (:requester_id, :skill_id, :title, :description, :location, :urgency, 'Pending')"
        );

        $stmt->execute([
            'requester_id' => (int) $_SESSION['user_id'],
            'skill_id' => $skillId,
            'title' => $title,
            'description' => $description,
            'location' => $location,
            'urgency' => $urgency
        ]);

        sendResponse(
            true,
            'Assistance request submitted successfully!',
            ['request_id' => (int) $conn->lastInsertId()],
            201
        );
    }

    sendResponse(false, 'Method not allowed.', [], 405);

} catch (Throwable $e) {
    error_log($e->getMessage());

    sendResponse(
        false,
        'Unable to process assistance request.',
        [],
        500
    );
}
