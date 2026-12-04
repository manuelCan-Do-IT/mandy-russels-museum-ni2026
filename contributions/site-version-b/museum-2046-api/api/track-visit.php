<?php

/**
 * MUSEUM 2046
 * API de mesure d'audience
 */

require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json; charset=utf-8');

// 1. Vérifier la méthode HTTP
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {

    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';

    $allowedOrigins = [
        'http://localhost:5173',
        'http://127.0.0.1:5173'
    ];

    if (!in_array($origin, $allowedOrigins, true)) {
        http_response_code(403);
        exit;
    }

    header("Access-Control-Allow-Origin: $origin");
    header('Vary: Origin');
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');

    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {

    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Méthode non autorisée.'
    ]);

    exit;
}

// 2. Vérifier l'origine
$allowedOrigins = [
    'http://localhost:5173',
    'http://127.0.0.1:5173'
];

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if (!in_array($origin, $allowedOrigins, true)) {

    http_response_code(403);

    echo json_encode([
        'success' => false,
        'message' => 'Origine non autorisée.'
    ]);

    exit;
}

header("Access-Control-Allow-Origin: $origin");
header('Vary: Origin');

// 3. Récupérer les données
$input = json_decode(file_get_contents('php://input'), true);

if (!is_array($input) || !isset($input['page'])) {

    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Données invalides.'
    ]);

    exit;
}

// 4. Pages autorisées
$allowedPages = [
    '/',
    '/timeline',
    '/collections',
    '/inventors',
    '/exhibitions',
    '/guided-tour',
    '/future-challenge',
    '/search'
];

$page = $input['page'];

if (!is_string($page) || !in_array($page, $allowedPages, true)) {

    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Page inconnue.'
    ]);

    exit;
}

// 5. Enregistrer la consultation
try {

    $visitDate = date('Y-m-d');

    $sql = "
        INSERT INTO visits (page_path, visit_date, visit_count)
        VALUES (:page, :visit_date, 1)
        ON DUPLICATE KEY UPDATE
        visit_count = visit_count + 1
    ";

    $statement = $pdo->prepare($sql);

    $statement->execute([
        ':page' => $page,
        ':visit_date' => $visitDate
    ]);

    echo json_encode([
        'success' => true,
        'message' => 'Consultation enregistrée.'
    ]);

} catch (PDOException $e) {

    error_log('Erreur audience MUSEUM 2046 : ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Erreur lors de l’enregistrement.'
    ]);
}