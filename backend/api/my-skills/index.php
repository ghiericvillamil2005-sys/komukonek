
<?php

require_once __DIR__ . '/../../config/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, 'Method not allowed.', [], 405);
}

if (empty($_SESSION['user_id'])) {
    sendResponse(false, 'Authentication required.', [], 401);
}

$input = json_decode(file_get_contents('php://input'), true);

if (!is_array($input)) {
    sendResponse(false, 'Invalid request data.', [], 400);
}

$skillName = trim($input['skill_name'] ?? '');
$category = trim($input['category'] ?? '');
$description = trim($input['description'] ?? '');
$proficiency = trim($input['proficiency'] ?? 'Beginner');
$experienceYears = (int) ($input['experience_years'] ?? 0);

$allowedProficiency = ['Beginner', 'Intermediate', 'Advanced'];

if ($skillName === '' || $category === '') {
    sendResponse(false, 'Skill name and category are required.', [], 422);
}

if (!in_array($proficiency, $allowedProficiency, true)) {
    sendResponse(false, 'Invalid proficiency level.', [], 422);
}

if ($experienceYears < 0 || $experienceYears > 100) {
    sendResponse(false, 'Invalid years of experience.', [], 422);
}

$conn = null;

try {
    $conn = getDatabase();
    $conn->beginTransaction();

    // Check whether the skill already exists.
    $checkSkill = $conn->prepare(
        "SELECT id FROM skills WHERE skill_name = :skill_name LIMIT 1"
    );

    $checkSkill->execute(['skill_name' => $skillName]);
    $existingSkill = $checkSkill->fetch();

    if ($existingSkill) {
        $skillId = (int) $existingSkill['id'];
    } else {
        // Create a new community skill.
        $insertSkill = $conn->prepare(
            "INSERT INTO skills (skill_name, category, description)
             VALUES (:skill_name, :category, :description)"
        );

        $insertSkill->execute([
            'skill_name' => $skillName,
            'category' => $category,
            'description' => $description
        ]);

        $skillId = (int) $conn->lastInsertId();
    }

    $userId = (int) $_SESSION['user_id'];

    // Prevent duplicate skills for the same member.
    $checkUserSkill = $conn->prepare(
        "SELECT id FROM user_skills
         WHERE user_id = :user_id AND skill_id = :skill_id
         LIMIT 1"
    );

    $checkUserSkill->execute([
        'user_id' => $userId,
        'skill_id' => $skillId
    ]);

    if ($checkUserSkill->fetch()) {
        $conn->rollBack();
        sendResponse(false, 'You have already added this skill.', [], 409);
    }

    // Connect the skill to the logged-in member.
    $insertUserSkill = $conn->prepare(
        "INSERT INTO user_skills
         (user_id, skill_id, experience_years, proficiency, description)
         VALUES
         (:user_id, :skill_id, :experience_years, :proficiency, :description)"
    );

    $insertUserSkill->execute([
        'user_id' => $userId,
        'skill_id' => $skillId,
        'experience_years' => $experienceYears,
        'proficiency' => $proficiency,
        'description' => $description
    ]);

    $conn->commit();

    sendResponse(true, 'Your skill has been added successfully!', [
        'skill_id' => $skillId
    ], 201);

} catch (Throwable $e) {
    if ($conn && $conn->inTransaction()) {
        $conn->rollBack();
    }

    error_log($e->getMessage());

    sendResponse(false, 'Unable to add your skill. Please try again.', [], 500);
}
