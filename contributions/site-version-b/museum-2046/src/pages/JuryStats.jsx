import { useEffect, useState } from 'react';
import '../styles/jury-stats.css';

const API_URL = 'http://localhost/museum-2046-api/api/stats.php';

function JuryStats() {
    const [statistics, setStatistics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    async function fetchStatistics() {
        try {
            setLoading(true);
            setError('');

            const response = await fetch(API_URL, {
    method: 'GET',
    credentials: 'include'
});

            if (!response.ok) {
                throw new Error('Impossible de récupérer les statistiques.');
            }

            const data = await response.json();

            if (!data.success) {
                throw new Error(data.message);
            }

            setStatistics(data.statistics);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchStatistics();

        // Actualisation automatique toutes les 30 secondes
        const interval = setInterval(fetchStatistics, 30000);

        return () => clearInterval(interval);
    }, []);

    const formatDate = (date) => {
        if (!date) return 'Aucune consultation';

        return new Date(`${date}T12:00:00`).toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        });
    };

    const maxVisits = statistics?.daily_visits?.length
        ? Math.max(...statistics.daily_visits.map(day => Number(day.total)), 1)
        : 1;

    if (loading && !statistics) {
        return (
            <div className="jury-loading">
                <div className="spinner-border text-info"></div>
                <p>Chargement des statistiques du musée...</p>
            </div>
        );
    }

    if (error && !statistics) {
        return (
            <div className="jury-error">
                <i className="bi bi-exclamation-triangle"></i>
                <h2>Connexion impossible</h2>
                <p>{error}</p>

                <button onClick={fetchStatistics}>
                    Réessayer
                </button>
            </div>
        );
    }

    return (
        <div className="jury-dashboard">

            <div className="container py-5">

                {/* EN-TÊTE */}

                <div className="jury-header">

                    <div>
                        <span className="jury-eyebrow">
                            MUSEUM 2046 · ANALYTICS
                        </span>

                        <h1>
                            Tableau de bord
                            <span> des statistiques</span>
                        </h1>

                        <p>
                            Suivez la fréquentation et l'activité
                            du musée en temps réel.
                        </p>
                    </div>

                    <button
                        className="jury-refresh"
                        onClick={fetchStatistics}
                        disabled={loading}
                    >
                        <i className="bi bi-arrow-clockwise"></i>
                        Actualiser
                    </button>

                </div>

                {error && (
                    <div className="jury-warning">
                        Actualisation impossible : {error}
                    </div>
                )}

                {/* INDICATEURS */}

                <div className="jury-stats-grid">

                    <div className="jury-stat-card">
                        <div className="jury-stat-icon">
                            <i className="bi bi-eye"></i>
                        </div>

                        <span>Consultations totales</span>

                        <strong>
                            {statistics.total_visits}
                        </strong>

                        <small>Pages vues enregistrées</small>
                    </div>

                    <div className="jury-stat-card">
                        <div className="jury-stat-icon">
                            <i className="bi bi-window-stack"></i>
                        </div>

                        <span>Pages consultées</span>

                        <strong>
                            {statistics.total_pages}
                        </strong>

                        <small>Pages différentes</small>
                    </div>

                    <div className="jury-stat-card">
                        <div className="jury-stat-icon">
                            <i className="bi bi-calendar-check"></i>
                        </div>

                        <span>Dernière activité</span>

                        <strong className="jury-date-value">
                            {formatDate(statistics.last_visit)}
                        </strong>

                        <small>Dernière date enregistrée</small>
                    </div>

                </div>

                {/* PAGES POPULAIRES */}

                <section className="jury-section">

                    <div className="jury-section-heading">
                        <div>
                            <span>FRÉQUENTATION</span>
                            <h2>Pages les plus consultées</h2>
                        </div>
                    </div>

                    <div className="jury-popular-list">

                        {statistics.popular_pages.length > 0 ? (
                            statistics.popular_pages.map((page, index) => {
                                const percentage = statistics.total_visits > 0
                                    ? (Number(page.total) / statistics.total_visits) * 100
                                    : 0;

                                return (
                                    <div className="jury-popular-item" key={page.page_path}>

                                        <div className="jury-popular-info">
                                            <span className="jury-rank">
                                                {String(index + 1).padStart(2, '0')}
                                            </span>

                                            <strong>{page.page_path}</strong>

                                            <span>{page.total} consultation(s)</span>
                                        </div>

                                        <div className="jury-progress">
                                            <div
                                                style={{ width: `${percentage}%` }}
                                            ></div>
                                        </div>

                                    </div>
                                );
                            })
                        ) : (
                            <p>Aucune consultation enregistrée.</p>
                        )}

                    </div>

                </section>

                {/* ÉVOLUTION QUOTIDIENNE */}

                <section className="jury-section">

                    <div className="jury-section-heading">
                        <div>
                            <span>ÉVOLUTION</span>
                            <h2>Fréquentation quotidienne</h2>
                        </div>
                    </div>

                    <div className="jury-chart">

                        {statistics.daily_visits.length > 0 ? (
                            statistics.daily_visits.map((day) => (
                                <div className="jury-chart-column" key={day.visit_date}>

                                    <strong>{day.total}</strong>

                                    <div className="jury-chart-bar-container">
                                        <div
                                            className="jury-chart-bar"
                                            style={{
                                                height: `${Math.max(
                                                    (Number(day.total) / maxVisits) * 100,
                                                    4
                                                )}%`
                                            }}
                                        ></div>
                                    </div>

                                    <span>
                                        {new Date(`${day.visit_date}T12:00:00`)
                                            .toLocaleDateString('fr-FR', {
                                                day: '2-digit',
                                                month: '2-digit'
                                            })}
                                    </span>

                                </div>
                            ))
                        ) : (
                            <p>Aucune donnée disponible.</p>
                        )}

                    </div>

                </section>

                {/* INFORMATIONS */}

                <div className="jury-privacy-note">
                    <i className="bi bi-shield-check"></i>

                    <div>
                        <strong>Mesure d'audience respectueuse de la vie privée</strong>

                        <p>
                            Les statistiques présentées sont agrégées par page
                            et par date. Aucun profil individuel de visiteur
                            n'est créé par ce compteur.
                        </p>
                    </div>
                </div>

                <div className="jury-footer">
                    MUSEUM 2046 · Système de mesure d'audience
                </div>

            </div>

        </div>
    );
}

export default JuryStats;