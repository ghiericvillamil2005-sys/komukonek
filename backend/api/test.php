
<?php

require_once __DIR__ . '/../config/bootstrap.php';

try {
    $conn = getDatabase();

    sendResponse(
        true,
        'KOMUKONEK API is working!',
        ['database' => 'connected']
    );

} catch (Throwable $e) {
    error_log($e->getMessage());

    sendResponse(
        false,
        'Database connection failed.',
        [],
        500
    );
}
