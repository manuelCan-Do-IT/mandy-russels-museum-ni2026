<?php

/*
 * Adapté pour le serveur du musée à partir de l'API de Blaise
 * (contributions/site-version-b/museum-2046-api). Changements : origines autorisées lues dans
 * config/origines.php, pages comptées = pages du musée, attente après un essai de connexion raté.
 */


/**
 * =====================================================
 * MUSEUM 2046
 * VÉRIFICATION DE LA SESSION DU JURY
 * =====================================================
 */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate');

// =====================================================
// 1. CONFIGURATION CORS
// =====================================================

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
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Vary: Origin');

// =====================================================
// 2. GESTION DES REQUÊTES OPTIONS
// =====================================================

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// =====================================================
// 3. VÉRIFICATION DE LA MÉTHODE HTTP
// =====================================================

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Méthode non autorisée.'
    ]);

    exit;
}

// =====================================================
// 4. DÉMARRAGE DE LA SESSION
// =====================================================

$isHttps = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';

session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => $isHttps,
    'httponly' => true,
    'samesite' => 'Strict'
]);

session_start();

// =====================================================
// 5. VÉRIFICATION DE L'AUTHENTIFICATION
// =====================================================

$authenticated = !empty($_SESSION['jury_authenticated']);

$sessionTimeout = 1800;

// Vérifier l'expiration de la session

if (
    $authenticated &&
    (
        empty($_SESSION['jury_last_activity']) ||
        time() - $_SESSION['jury_last_activity'] > $sessionTimeout
    )
) {

    $authenticated = false;

    $_SESSION = [];

    if (ini_get('session.use_cookies')) {

        $params = session_get_cookie_params();

        setcookie(session_name(), '', [
            'expires' => time() - 42000,
            'path' => $params['path'],
            'domain' => $params['domain'],
            'secure' => $params['secure'],
            'httponly' => $params['httponly'],
            'samesite' => 'Strict'
        ]);
    }

    session_destroy();

} elseif ($authenticated) {

    // Actualiser la dernière activité

    $_SESSION['jury_last_activity'] = time();
}

// =====================================================
// 6. RÉPONSE JSON
// =====================================================

echo json_encode([
    'success' => true,
    'authenticated' => $authenticated
], JSON_UNESCAPED_UNICODE);