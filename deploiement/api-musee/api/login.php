<?php

/*
 * Adapté pour le serveur du musée à partir de l'API de Blaise
 * (contributions/site-version-b/museum-2046-api). Changements : origines autorisées lues dans
 * config/origines.php, pages comptées = pages du musée, attente après un essai de connexion raté.
 */


/**
 * =====================================================
 * MUSEUM 2046
 * AUTHENTIFICATION DE L'ESPACE JURY
 * =====================================================
 */

// 1. Configuration générale

header('Content-Type: application/json; charset=utf-8');

$allowedOrigins = require __DIR__ . '/../config/origines.php';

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
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Vary: Origin');

// 2. Gestion des requêtes OPTIONS

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// 3. Vérifier la méthode HTTP

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Méthode non autorisée.'
    ]);

    exit;
}

// 4. Charger la configuration du jury

$config = require_once __DIR__ . '/../config/jury.php';

// 5. Récupérer le mot de passe envoyé

$input = json_decode(file_get_contents('php://input'), true);

if (!is_array($input) || !isset($input['password']) || !is_string($input['password'])) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Veuillez saisir votre mot de passe.'
    ]);

    exit;
}

// 6. Vérifier le mot de passe

if (!password_verify($input['password'], $config['password_hash'])) {
    usleep(800000); // ralentit les essais répétés
    http_response_code(401);

    echo json_encode([
        'success' => false,
        'message' => 'Mot de passe incorrect.'
    ]);

    exit;
}

// 7. Configurer la session sécurisée

$isHttps = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';

session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => $isHttps,
    'httponly' => true,
    'samesite' => 'Strict'
]);

session_start();

// Renouveler l'identifiant de session
session_regenerate_id(true);

// 8. Enregistrer l'authentification

$_SESSION['jury_authenticated'] = true;
$_SESSION['jury_login_time'] = time();
$_SESSION['jury_last_activity'] = time();

// 9. Réponse

echo json_encode([
    'success' => true,
    'message' => 'Connexion réussie.'
], JSON_UNESCAPED_UNICODE);