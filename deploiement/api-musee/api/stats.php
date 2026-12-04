<?php

/*
 * Adapté pour le serveur du musée à partir de l'API de Blaise
 * (contributions/site-version-b/museum-2046-api). Changements : origines autorisées lues dans
 * config/origines.php, pages comptées = pages du musée, attente après un essai de connexion raté.
 */


/**
 * =====================================================
 * MUSEUM 2046
 * API DES STATISTIQUES — ACCÈS PROTÉGÉ
 * =====================================================
 */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');

// =====================================================
// 1. CONFIGURATION CORS
// =====================================================

$allowedOrigins = require __DIR__ . '/../config/origines.php';

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if ($origin !== '' && !in_array($origin, $allowedOrigins, true)) {
    http_response_code(403);

    echo json_encode([
        'success' => false,
        'message' => 'Origine non autorisée.'
    ]);

    exit;
}

if ($origin !== '') {
    header("Access-Control-Allow-Origin: $origin");
    header('Access-Control-Allow-Credentials: true');
    header('Vary: Origin');
}

// =====================================================
// 2. VÉRIFICATION DE LA MÉTHODE HTTP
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
// 3. VÉRIFICATION DE LA SESSION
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

$sessionTimeout = 1800;

if (
    empty($_SESSION['jury_authenticated']) ||
    empty($_SESSION['jury_last_activity'])
) {
    http_response_code(401);

    echo json_encode([
        'success' => false,
        'message' => 'Accès refusé. Veuillez vous connecter.'
    ]);

    exit;
}

// Vérifier l'expiration de la session

if (time() - $_SESSION['jury_last_activity'] > $sessionTimeout) {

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

    http_response_code(401);

    echo json_encode([
        'success' => false,
        'message' => 'Session expirée. Veuillez vous reconnecter.'
    ]);

    exit;
}

// Actualiser l'activité

$_SESSION['jury_last_activity'] = time();

// Libérer le verrou de session avant les requêtes SQL

session_write_close();

// =====================================================
// 4. CONNEXION À LA BASE DE DONNÉES
// =====================================================

require_once __DIR__ . '/../config/database.php';

// =====================================================
// 5. RÉCUPÉRATION DES STATISTIQUES
// =====================================================

try {

    // Total des consultations

    $totalQuery = $pdo->query("
        SELECT COALESCE(SUM(visit_count), 0)
        FROM visits
    ");

    $totalVisits = (int) $totalQuery->fetchColumn();

    // Nombre de pages différentes

    $pagesQuery = $pdo->query("
        SELECT COUNT(DISTINCT page_path)
        FROM visits
    ");

    $totalPages = (int) $pagesQuery->fetchColumn();

    // Pages les plus consultées

    $popularQuery = $pdo->query("
        SELECT
            page_path,
            SUM(visit_count) AS total
        FROM visits
        GROUP BY page_path
        ORDER BY total DESC
    ");

    $popularPages = $popularQuery->fetchAll(PDO::FETCH_ASSOC);

    foreach ($popularPages as &$page) {
        $page['total'] = (int) $page['total'];
    }

    unset($page);

    // Fréquentation quotidienne

    $dailyQuery = $pdo->query("
        SELECT
            visit_date,
            SUM(visit_count) AS total
        FROM visits
        GROUP BY visit_date
        ORDER BY visit_date ASC
    ");

    $dailyVisits = $dailyQuery->fetchAll(PDO::FETCH_ASSOC);

    foreach ($dailyVisits as &$day) {
        $day['total'] = (int) $day['total'];
    }

    unset($day);

    // Dernière date de consultation

    $lastQuery = $pdo->query("
        SELECT MAX(visit_date)
        FROM visits
    ");

    $lastVisit = $lastQuery->fetchColumn();

    // =================================================
    // 6. RÉPONSE JSON
    // =================================================

    echo json_encode([
        'success' => true,
        'statistics' => [
            'total_visits' => $totalVisits,
            'total_pages' => $totalPages,
            'popular_pages' => $popularPages,
            'daily_visits' => $dailyVisits,
            'last_visit' => $lastVisit
        ]
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {

    error_log(
        'Erreur statistiques MUSEUM 2046 : ' . $e->getMessage()
    );

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Impossible de récupérer les statistiques.'
    ], JSON_UNESCAPED_UNICODE);
}