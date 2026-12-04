<?php

/**
 * =====================================================
 * MUSEUM 2046
 * API DES STATISTIQUES — ACCÈS PROTÉGÉ
 * =====================================================
 */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate');

// =====================================================
// 1. CONFIGURATION CORS
// =====================================================

$allowedOrigins = [
    'http://localhost:5173',
    'http://127.0.0.1:5173'
];

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if (
    $origin !== '' &&
    !in_array($origin, $allowedOrigins, true)
) {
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

// Vérifier l'authentification

if (empty($_SESSION['jury_authenticated'])) {

    http_response_code(401);

    echo json_encode([
        'success' => false,
        'message' => 'Accès refusé. Veuillez vous connecter.'
    ]);

    exit;
}

// Expiration après 30 minutes d'inactivité

$sessionTimeout = 1800;

if (
    isset($_SESSION['jury_last_activity']) &&
    time() - $_SESSION['jury_last_activity'] > $sessionTimeout
) {
    $_SESSION = [];
    session_destroy();

    http_response_code(401);

    echo json_encode([
        'success' => false,
        'message' => 'Session expirée. Veuillez vous reconnecter.'
    ]);

    exit;
}

$_SESSION['jury_last_activity'] = time();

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

    // Nombre de pages différentes consultées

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

    $popularPages = $popularQuery->fetchAll();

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

    $dailyVisits = $dailyQuery->fetchAll();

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