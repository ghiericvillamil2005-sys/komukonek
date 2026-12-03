
<?php

require_once __DIR__ . '/../../config/bootstrap.php';

if (empty($_SESSION['user_id'])) {
    sendResponse(false, 'Authentication required.', [], 401);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, 'Method not allowed.', [], 405);
}

$input = json_decode(file_get_contents('php://input'), true);

if (!is_array($input)) {
    sendResponse(false, 'Invalid request data.', [], 400);
}

$fullName = trim($input['full_name'] ?? '');
$phone = trim($input['phone'] ?? '');
$bio = trim($input['bio'] ?? '');
$address = trim($input['address'] ?? '');
$barangay = trim($input['barangay'] ?? '');
$city = trim($input['city'] ?? '');
$availability = trim($input['availability'] ?? '');

if ($fullName === '') {
    sendResponse(false, 'Full name is required.', [], 422);
}

try {
    $conn = getDatabase();

    $userId = (int) $_SESSION['user_id'];

    $stmt = $conn->prepare(
        "UPDATE users
         SET full_name = :full_name,
             phone = :phone,
             bio = :bio,
             address = :address,
             barangay = :barangay,
             city = :city,
             availability = :availability
         WHERE id = :user_id"
    );

    $stmt->execute([
        'full_name' => $fullName,
        'phone' => $phone,
        'bio' => $bio,
        'address' => $address,
        'barangay' => $barangay,
        'city' => $city,
        'availability' => $availability,
        'user_id' => $userId
    ]);

    sendResponse(
        true,
        'Profile updated successfully!'
    );

} catch (Throwable $e) {
    error_log($e->getMessage());

    sendResponse(
        false,
        'Unable to update your profile.',
        [],
        500
    );
}
