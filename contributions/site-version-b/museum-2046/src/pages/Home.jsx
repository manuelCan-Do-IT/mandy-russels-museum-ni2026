import { Link } from 'react-router-dom';
import '../styles/home.css';

function Home() {

    return (

        <div className="museum-home">

            {/* ==================================
                HERO SECTION
            ================================== */}

            <section className="home-hero">

                <div className="hero-background-grid"></div>

                <div className="hero-glow hero-glow-one"></div>
                <div className="hero-glow hero-glow-two"></div>

                <div className="container hero-container">

                    <div className="row align-items-center">

                        {/* TEXTE PRINCIPAL */}

                        <div className="col-lg-6 hero-content">

                            <div className="hero-badge">

                                <span className="hero-status-dot"></span>

                                <span>EXPÉDITION TEMPORELLE</span>

                                <span className="hero-badge-year">
                                    2006 — 2046
                                </span>

                            </div>

                            <h1 className="hero-title">

                                Le futur a
                                <br />

                                une histoire<span>.</span>

                            </h1>

                            <p className="hero-description">

                                Quarante années d'inventions, de découvertes
                                et d'idées audacieuses.

                                <br />

                                Explorez les grandes innovations qui ont
                                transformé notre monde et imaginez celles
                                qui pourraient façonner demain.

                            </p>

                            <div className="hero-buttons">

                                <Link
                                    to="/timeline"
                                    className="hero-primary-btn"
                                >

                                    Commencer la visite

                                    <i className="bi bi-arrow-right"></i>

                                </Link>

                                <Link
                                    to="/collections"
                                    className="hero-secondary-btn"
                                >

                                    <i className="bi bi-grid"></i>

                                    Explorer les collections

                                </Link>

                            </div>

                            {/* STATISTIQUES */}

                            <div className="hero-statistics">

                                <div className="hero-stat">

                                    <h3>40<span> ans</span></h3>

                                    <p>D'histoire et de prospective</p>

                                </div>

                                <div className="hero-stat">

                                    <h3>2006<span>—2046</span></h3>

                                    <p>Une traversée du temps</p>

                                </div>

                                <div className="hero-stat">

                                    <h3>∞</h3>

                                    <p>Possibilités à explorer</p>

                                </div>

                            </div>

                        </div>


                        {/* ILLUSTRATION FUTURISTE */}

                        <div className="col-lg-6 hero-visual">

                            <div className="universe-scene">

                                <div className="universe-orbit orbit-large"></div>

                                <div className="universe-orbit orbit-medium"></div>

                                <div className="universe-orbit orbit-small"></div>

                                <div className="universe-planet">

                                    <div className="planet-light"></div>

                                    <div className="planet-surface"></div>

                                </div>

                                <div className="floating-information info-top">

                                    <i className="bi bi-cpu"></i>

                                    <div>

                                        <span>INNOVATION</span>

                                        <strong>EN MOUVEMENT</strong>

                                    </div>

                                </div>

                                <div className="floating-information info-bottom">

                                    <i className="bi bi-stars"></i>

                                    <div>

                                        <span>HORIZON</span>

                                        <strong>2046</strong>

                                    </div>

                                </div>

                                <div className="universe-caption">

                                    FIG. 01 — EXPLORER LES FUTURS POSSIBLES

                                </div>

                            </div>

                        </div>

                    </div>

                </div>

                <div className="hero-scroll">

                    <span>DÉCOUVRIR LE MUSÉE</span>

                    <i className="bi bi-arrow-down"></i>

                </div>

            </section>


            {/* ==================================
                INTRODUCTION
            ================================== */}

            <section className="home-introduction">

                <div className="container">

                    <div className="row align-items-end">

                        <div className="col-lg-7">

                            <span className="section-label">

                                BIENVENUE DANS MUSEUM 2046

                            </span>

                            <h2 className="section-title">

                                Quarante ans pour comprendre
                                <span> le monde de demain.</span>

                            </h2>

                        </div>

                        <div className="col-lg-5">

                            <p className="section-description">

                                Une invention peut changer une vie.
                                Une découverte peut transformer une société.
                                Une idée peut ouvrir un nouveau chapitre
                                de l'histoire humaine.

                                MUSEUM 2046 vous invite à explorer ces
                                transformations.

                            </p>

                        </div>

                    </div>


                    <div className="introduction-cards">

                        <article className="intro-card">

                            <div className="intro-card-number">01</div>

                            <div className="intro-card-icon">

                                <i className="bi bi-hourglass-split"></i>

                            </div>

                            <h3>Se souvenir</h3>

                            <p>

                                Redécouvrir les inventions, les découvertes
                                et les événements qui ont réellement marqué
                                la période 2006–2026.

                            </p>

                        </article>


                        <article className="intro-card">

                            <div className="intro-card-number">02</div>

                            <div className="intro-card-icon">

                                <i className="bi bi-lightbulb"></i>

                            </div>

                            <h3>S'émerveiller</h3>

                            <p>

                                Mettre en lumière les inventeurs,
                                les chercheurs, les collectifs et les
                                aventures humaines derrière les innovations.

                            </p>

                        </article>


                        <article className="intro-card">

                            <div className="intro-card-number">03</div>

                            <div className="intro-card-icon">

                                <i className="bi bi-telescope"></i>

                            </div>

                            <h3>Imaginer demain</h3>

                            <p>

                                Explorer des scénarios fictifs et
                                des futurs possibles entre 2027 et 2046.

                            </p>

                        </article>

                    </div>

                </div>

            </section>


            {/* ==================================
                DEUX ÉPOQUES
            ================================== */}

            <section className="home-eras">

                <div className="container">

                    <div className="text-center eras-heading">

                        <span className="section-label">

                            UN VOYAGE À TRAVERS LE TEMPS

                        </span>

                        <h2 className="section-title">

                            Deux époques.
                            <span> Une seule aventure.</span>

                        </h2>

                        <p>

                            Distinguer les traces du passé des visions
                            que nous imaginons pour l'avenir.

                        </p>

                    </div>


                    <div className="row g-4">

                        {/* HISTOIRE */}

                        <div className="col-lg-6">

                            <article className="era-card era-history">

                                <div className="era-top">

                                    <span className="era-tag">

                                        <i className="bi bi-clock-history"></i>

                                        ARCHIVES HISTORIQUES

                                    </span>

                                    <span className="era-period">
                                        2006 — 2026
                                    </span>

                                </div>

                                <div className="era-icon">

                                    <i className="bi bi-globe2"></i>

                                </div>

                                <h3>Le monde qui a existé.</h3>

                                <p>

                                    Des innovations documentées, des
                                    découvertes scientifiques et des
                                    transformations technologiques qui
                                    ont façonné notre époque.

                                </p>

                                <Link to="/timeline">

                                    Explorer les archives

                                    <i className="bi bi-arrow-right"></i>

                                </Link>

                            </article>

                        </div>


                        {/* FUTUR */}

                        <div className="col-lg-6">

                            <article className="era-card era-future">

                                <div className="era-top">

                                    <span className="era-tag">

                                        <i className="bi bi-stars"></i>

                                        LABORATOIRE PROSPECTIF

                                    </span>

                                    <span className="era-period">
                                        2027 — 2046
                                    </span>

                                </div>

                                <div className="era-icon">

                                    <i className="bi bi-rocket-takeoff"></i>

                                </div>

                                <h3>Le monde que nous imaginons.</h3>

                                <p>

                                    Des inventions fictives, des scénarios
                                    prospectifs et des idées audacieuses
                                    pour questionner les futurs possibles.

                                </p>

                                <Link to="/expositions">

                                    Explorer les futurs

                                    <i className="bi bi-arrow-right"></i>

                                </Link>

                            </article>

                        </div>

                    </div>

                </div>

            </section>


            {/* ==================================
                COLLECTIONS
            ================================== */}

            <section className="home-collections">

                <div className="container">

                    <div className="collections-heading">

                        <div>

                            <span className="section-label">

                                LES UNIVERS DU MUSÉE

                            </span>

                            <h2 className="section-title">

                                Explorez nos <span>collections.</span>

                            </h2>

                        </div>

                        <Link to="/collections" className="all-collections">

                            Toutes les collections

                            <i className="bi bi-arrow-up-right"></i>

                        </Link>

                    </div>


                    <div className="row g-4">

                        <div className="col-md-6 col-lg-3">

                            <Link
                                to="/collections"
                                className="home-collection-card"
                            >

                                <i className="bi bi-cpu"></i>

                                <h3>Numérique</h3>

                                <p>

                                    Intelligence artificielle,
                                    informatique et technologies.

                                </p>

                                <span>Explorer <i className="bi bi-arrow-right"></i></span>

                            </Link>

                        </div>


                        <div className="col-md-6 col-lg-3">

                            <Link
                                to="/collections"
                                className="home-collection-card"
                            >

                                <i className="bi bi-heart-pulse"></i>

                                <h3>Santé & vivant</h3>

                                <p>

                                    Médecine, biotechnologies
                                    et découvertes scientifiques.

                                </p>

                                <span>Explorer <i className="bi bi-arrow-right"></i></span>

                            </Link>

                        </div>


                        <div className="col-md-6 col-lg-3">

                            <Link
                                to="/collections"
                                className="home-collection-card"
                            >

                                <i className="bi bi-globe-americas"></i>

                                <h3>Planète</h3>

                                <p>

                                    Énergie, climat, environnement
                                    et transition écologique.

                                </p>

                                <span>Explorer <i className="bi bi-arrow-right"></i></span>

                            </Link>

                        </div>


                        <div className="col-md-6 col-lg-3">

                            <Link
                                to="/collections"
                                className="home-collection-card"
                            >

                                <i className="bi bi-rocket-takeoff"></i>

                                <h3>Mobilité</h3>

                                <p>

                                    Transports, exploration spatiale
                                    et déplacements du futur.

                                </p>

                                <span>Explorer <i className="bi bi-arrow-right"></i></span>

                            </Link>

                        </div>

                    </div>

                </div>

            </section>


            {/* ==================================
                CALL TO ACTION
            ================================== */}

            <section className="home-final-cta">

                <div className="container">

                    <div className="final-cta-box">

                        <div>

                            <span className="section-label">

                                LE VOYAGE NE FAIT QUE COMMENCER

                            </span>

                            <h2>

                                Et si le futur
                                <br />

                                <span>s'écrivait maintenant ?</span>

                            </h2>

                            <p>

                                Découvrez les histoires qui ont changé
                                le monde et imaginez celles qui restent
                                à écrire.

                            </p>

                        </div>

                        <Link
                            to="/timeline"
                            className="hero-primary-btn"
                        >

                            Entrer dans le musée

                            <i className="bi bi-arrow-up-right"></i>

                        </Link>

                    </div>

                </div>

            </section>

        </div>

    );

}

export default Home;