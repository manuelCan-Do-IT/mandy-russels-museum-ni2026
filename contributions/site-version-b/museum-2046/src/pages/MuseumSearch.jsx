import { useState } from 'react';
import { Link } from 'react-router-dom';
import { searchMuseum } from '../utils/searchMuseum';
import '../styles/museum-search.css';

function MuseumSearch() {
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('');
    const [era, setEra] = useState('');

    const [showFilters, setShowFilters] = useState(false);

    const results = searchMuseum(query, {
        category,
        era
    });

    const handleReset = () => {
        setQuery('');
        setCategory('');
        setEra('');
    };

    const hasSearch = query.trim() !== '' || category !== '' || era !== '';

    const getEraClass = (itemEra) => {
        if (itemEra === 'Histoire') return 'history';
        if (itemEra === 'Futur imaginé') return 'future';
        return 'collection';
    };

    return (
        <div className="museum-search-page">

            {/* HERO */}
            <section className="search-hero">

                <div className="search-hero-content">

                    <span className="search-eyebrow">
                        <i className="bi bi-stars"></i>
                        CENTRE DE RECHERCHE MUSEUM 2046
                    </span>

                    <h1>
                        Explorez.
                        <span>Découvrez.</span>
                        Comprenez.
                    </h1>

                    <p>
                        Une invention, une personnalité, une découverte
                        scientifique ou un futur possible...
                        Retrouvez tout ce qui compose notre musée.
                    </p>

                </div>

                <div className="search-orbit orbit-one"></div>
                <div className="search-orbit orbit-two"></div>

            </section>

            {/* SEARCH ENGINE */}
            <section className="search-engine-section">

                <div className="search-box">

                    <i className="bi bi-search search-main-icon"></i>

                    <input
                        type="search"
                        placeholder="Que souhaitez-vous découvrir ?"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        aria-label="Rechercher dans le musée"
                    />

                    {query && (
                        <button
                            className="search-clear"
                            onClick={() => setQuery('')}
                            aria-label="Effacer la recherche"
                        >
                            <i className="bi bi-x-lg"></i>
                        </button>
                    )}

                    <button
                        className="search-filter-toggle"
                        onClick={() => setShowFilters(!showFilters)}
                        aria-expanded={showFilters}
                    >
                        <i className="bi bi-sliders"></i>
                        Filtres
                    </button>

                </div>

                {/* FILTERS */}
                {showFilters && (

                    <div className="search-filters">

                        <div className="filter-group">

                            <label htmlFor="search-category">
                                Catégorie
                            </label>

                            <select
                                id="search-category"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                            >
                                <option value="">Toutes les catégories</option>
                                <option value="Innovation">Innovation</option>
                                <option value="Découverte scientifique">
                                    Découverte scientifique
                                </option>
                                <option value="Inventrice">Inventrice</option>
                                <option value="Inventeur et scientifique">
                                    Inventeur et scientifique
                                </option>
                                <option value="Collection">Collection</option>
                                <option value="Exposition prospective">
                                    Exposition prospective
                                </option>
                                <option value="Inventrice fictive">
                                    Inventrice fictive
                                </option>
                                <option value="Inventeur fictif">
                                    Inventeur fictif
                                </option>
                            </select>

                        </div>

                        <div className="filter-group">

                            <label htmlFor="search-era">
                                Période
                            </label>

                            <select
                                id="search-era"
                                value={era}
                                onChange={(e) => setEra(e.target.value)}
                            >
                                <option value="">Toutes les périodes</option>
                                <option value="Histoire">2006 — 2026 · Histoire</option>
                                <option value="Futur imaginé">2027 — 2046 · Futur imaginé</option>
                                <option value="Collection">Collections</option>
                            </select>

                        </div>

                        <button
                            className="reset-filters"
                            onClick={handleReset}
                        >
                            <i className="bi bi-arrow-counterclockwise"></i>
                            Réinitialiser
                        </button>

                    </div>

                )}

                {/* SEARCH RESULTS */}
                <div className="search-results">

                    {!hasSearch ? (

                        <div className="search-empty">

                            <div className="search-empty-icon">
                                <i className="bi bi-compass"></i>
                            </div>

                            <h2>Votre exploration commence ici.</h2>

                            <p>
                                Saisissez un mot-clé pour découvrir
                                les trésors de MUSEUM 2046.
                            </p>

                            <div className="search-suggestions">

                                <span>Essayez :</span>

                                {['Intelligence artificielle', 'ADN', 'Espace', 'Jennifer Doudna'].map(
                                    (suggestion) => (
                                        <button
                                            key={suggestion}
                                            onClick={() => setQuery(suggestion)}
                                        >
                                            {suggestion}
                                        </button>
                                    )
                                )}

                            </div>

                        </div>

                    ) : (

                        <>

                            <div className="search-results-header">

                                <div>
                                    <span className="search-results-label">
                                        RÉSULTATS DE L'EXPLORATION
                                    </span>

                                    <h2>
                                        {results.length} résultat(s) trouvé(s)
                                    </h2>
                                </div>

                                <button
                                    className="search-reset-link"
                                    onClick={handleReset}
                                >
                                    Effacer la recherche
                                </button>

                            </div>

                            {results.length > 0 ? (

                                <div className="search-results-grid">

                                    {results.map((item, index) => (

                                        <article
                                            className="search-result-card"
                                            key={`${item.title}-${index}`}
                                        >

                                            <div className="result-card-top">

                                                <span className={`result-era ${getEraClass(item.era)}`}>
                                                    {item.era}
                                                </span>

                                                <span className="result-year">
                                                    {item.year}
                                                </span>

                                            </div>

                                            <div className="result-card-icon">
                                                <i className="bi bi-stars"></i>
                                            </div>

                                            <span className="result-category">
                                                {item.category}
                                            </span>

                                            <h3>{item.title}</h3>

                                            <p>{item.description}</p>

                                            <div className="result-keywords">
                                                {item.keywords.slice(0, 3).map((keyword) => (
                                                    <span key={keyword}>
                                                        #{keyword}
                                                    </span>
                                                ))}
                                            </div>

                                            <Link
                                                to={item.path}
                                                className="result-discover"
                                            >
                                                Découvrir
                                                <i className="bi bi-arrow-up-right"></i>
                                            </Link>

                                        </article>

                                    ))}

                                </div>

                            ) : (

                                <div className="search-no-results">

                                    <i className="bi bi-search"></i>

                                    <h3>Aucun résultat trouvé</h3>

                                    <p>
                                        Nous n'avons trouvé aucun élément
                                        correspondant à votre recherche.
                                        Essayez d'autres mots-clés ou
                                        modifiez vos filtres.
                                    </p>

                                    <button onClick={handleReset}>
                                        Réinitialiser la recherche
                                    </button>

                                </div>

                            )}

                        </>

                    )}

                </div>

            </section>

            {/* FOOTER CTA */}
            <section className="search-bottom-cta">

                <span>AU-DELÀ DU CONNU</span>

                <h2>
                    Le prochain chapitre de l'histoire
                    reste à découvrir.
                </h2>

                <Link to="/guided-tour">
                    Commencer la visite guidée
                    <i className="bi bi-arrow-right"></i>
                </Link>

            </section>

        </div>
    );
}

export default MuseumSearch;