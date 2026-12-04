<?php

/*
 * Adapté pour le serveur du musée à partir de l'API de Blaise
 * (contributions/site-version-b/museum-2046-api). Changements : origines autorisées lues dans
 * config/origines.php, pages comptées = pages du musée.
 */


/**
 * MUSEUM 2046
 * API de mesure d'audience
 *
 * Mesure les consultations par page et par jour.
 * Aucune adresse IP, aucun cookie analytique
 * et aucun identifiant individuel ne sont enregistrés
 * dans la table visits.
 */

require_once __DIR__ . '/../config/database.php';

header('Content-Type: application/json; charset=utf-8');

// Fuseau horaire français
date_default_timezone_set('Europe/Paris');

// 1. Origines autorisées
$allowedOrigins = require __DIR__ . '/../config/origines.php';

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

// 2. Vérification de l'origine
if (!in_array($origin, $allowedOrigins, true)) {

    http_response_code(403);

    echo json_encode([
        'success' => false,
        'message' => 'Origine non autorisée.'
    ]);

    exit;
}

// 3. Gestion CORS
header("Access-Control-Allow-Origin: $origin");
header('Vary: Origin');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// 4. Gestion des requêtes OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {

    http_response_code(204);
    exit;
}

// 5. Vérification de la méthode HTTP
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {

    header('Allow: POST, OPTIONS');

    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Méthode non autorisée.'
    ]);

    exit;
}

// 6. Récupération des données JSON
$input = json_decode(
    file_get_contents('php://input'),
    true
);

if (
    !is_array($input) ||
    !isset($input['page']) ||
    !is_string($input['page'])
) {

    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Données invalides.'
    ]);

    exit;
}

// 7. Liste blanche des pages autorisées
$allowedPages = [
    '/',
    '/vestibule',
    '/voyage',
    '/salle',
    '/oeuvre',
    '/escape',
    '/vigile',
    '/musee-b',
    '/mentions-legales',
    '/confidentialite'
];

$page = $input['page'];

// Vérification stricte de la page
if (!in_array($page, $allowedPages, true)) {

    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Page inconnue.'
    ]);

    exit;
}

// 8. Enregistrement de la consultation
try {

    $visitDate = date('Y-m-d');

    $sql = "
        INSERT INTO visits (
            page_path,
            visit_date,
            visit_count
        )
        VALUES (
            :page,
            :visit_date,
            1
        )
        ON DUPLICATE KEY UPDATE
            visit_count = visit_count + 1
    ";

    $statement = $pdo->prepare($sql);

    $statement->execute([
        ':page' => $page,
        ':visit_date' => $visitDate
    ]);

    // Réponse positive
    http_response_code(200);

    echo json_encode([
        'success' => true,
        'message' => 'Consultation enregistrée.',
        'page' => $page,
        'date' => $visitDate
    ]);

} catch (PDOException $e) {

    // Enregistrement de l'erreur côté serveur
    error_log(
        'Erreur audience MUSEUM 2046 : ' .
        $e->getMessage()
    );

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Erreur lors de l’enregistrement.'
    ]);
}