
import { Link } from 'react-router-dom';
import '../styles/exhibitions.css';

const exhibitions = [
  {
    id: 1,
    title: 'La révolution numérique',
    subtitle: 'Comment le numérique a transformé nos vies',
    period: '2006 — 2026',
    type: 'PERMANENTE',
    category: 'Technologie',
    icon: 'bi-cpu',
    description:
      'Des smartphones à l’intelligence artificielle générative, explorez vingt années de transformations numériques.',
    status: 'history',
    label: 'Archives historiques',
  },
  {
    id: 2,
    title: 'Le vivant réinventé',
    subtitle: 'Quand la science repousse les frontières du possible',
    period: '2006 — 2026',
    type: 'PERMANENTE',
    category: 'Santé & sciences',
    icon: 'bi-heart-pulse',
    description:
      'Découvrez les avancées en génétique, en médecine et en biotechnologie qui ont marqué notre époque.',
    status: 'history',
    label: 'Archives historiques',
  },
  {
    id: 3,
    title: 'Une planète à préserver',
    subtitle: 'Les innovations face aux défis environnementaux',
    period: '2006 — 2026',
    type: 'PERMANENTE',
    category: 'Environnement',
    icon: 'bi-globe-americas',
    description:
      'Énergies renouvelables, nouvelles solutions de mobilité et innovations pour mieux protéger notre planète.',
    status: 'history',
    label: 'Archives historiques',
  },
  {
    id: 4,
    title: 'Les villes autonomes',
    subtitle: 'Et si les villes produisaient leur propre énergie ?',
    period: '2030 — 2035',
    type: 'PROSPECTIVE',
    category: 'Futur & environnement',
    icon: 'bi-buildings',
    description:
      'Imaginez des quartiers capables de produire, stocker et partager localement leur énergie.',
    status: 'future',
    label: 'Scénario fictif',
  },
  {
    id: 5,
    title: 'L’humain augmenté',
    subtitle: 'Jusqu’où la technologie peut-elle nous accompagner ?',
    period: '2035 — 2040',
    type: 'PROSPECTIVE',
    category: 'Sciences & société',
    icon: 'bi-person-bounding-box',
    description:
      'Explorez un futur possible où les technologies médicales et numériques accompagnent les capacités humaines.',
    status: 'future',
    label: 'Scénario fictif',
  },
  {
    id: 6,
    title: 'Habiter les étoiles',
    subtitle: 'L’exploration spatiale à l’horizon 2046',
    period: '2040 — 2046',
    type: 'PROSPECTIVE',
    category: 'Espace',
    icon: 'bi-stars',
    description:
      'Découvrez une vision imaginaire des habitats spatiaux et des nouvelles frontières de l’exploration humaine.',
    status: 'future',
    label: 'Scénario fictif',
  },
];

function Exhibitions() {
  return (
    <div className="exhibitions-page">

      {/* HERO */}
      <section className="exhibitions-hero">
        <div className="exhibitions-hero-decoration"></div>

        <div className="container exhibitions-hero-content">
          <span className="exhibitions-eyebrow">
            <i className="bi bi-easel2"></i>
            PROGRAMME DU MUSÉE
          </span>

          <h1>
            Des idées qui méritent <span>d’être exposées.</span>
          </h1>

          <p>
            Parcourez les grandes innovations de notre époque et plongez
            dans des expositions imaginant les futurs possibles de
            l’humanité.
          </p>

          <div className="exhibitions-hero-info">
            <div>
              <strong>06</strong>
              <span>Expositions</span>
            </div>

            <div>
              <strong>03</strong>
              <span>Univers thématiques</span>
            </div>

            <div>
              <strong>40</strong>
              <span>Années explorées</span>
            </div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="container exhibitions-intro">
        <div>
          <span className="section-label">LE MUSÉE PREND VIE</span>
          <h2>
            Chaque époque raconte <span>une révolution.</span>
          </h2>
        </div>

        <p>
          Nos expositions racontent les découvertes, les expériences
          humaines et les idées qui transforment notre rapport au monde.
          Certaines appartiennent à notre histoire, d’autres ouvrent
          les portes de futurs imaginaires.
        </p>
      </section>

      {/* PROGRAMME */}
      <section className="container exhibitions-program">
        <div className="exhibitions-section-heading">
          <div>
            <span className="section-label">À DÉCOUVRIR</span>
            <h2>Le programme des expositions</h2>
          </div>

          <span className="exhibitions-total">
            06 EXPÉRIENCES
          </span>
        </div>

        <div className="exhibitions-grid">
          {exhibitions.map((exhibition, index) => (
            <article
              className={`exhibition-card ${exhibition.status}`}
              key={exhibition.id}
              style={{ '--exhibition-index': index }}
            >
              <div className="exhibition-visual">
                <div className="exhibition-visual-orbit"></div>

                <div className="exhibition-main-icon">
                  <i className={`bi ${exhibition.icon}`}></i>
                </div>

                <span className="exhibition-number">
                  0{exhibition.id}
                </span>

                <span className="exhibition-period">
                  {exhibition.period}
                </span>
              </div>

              <div className="exhibition-content">
                <div className="exhibition-meta">
                  <span className="exhibition-type">
                    {exhibition.type}
                  </span>

                  <span>{exhibition.category}</span>
                </div>

                <h3>{exhibition.title}</h3>

                <h4>{exhibition.subtitle}</h4>

                <p>{exhibition.description}</p>

                <div className="exhibition-footer">
                  <span>
                    <i className="bi bi-info-circle"></i>
                    {exhibition.label}
                  </span>

                  <i className="bi bi-arrow-up-right"></i>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* DEUX ÉPOQUES */}
      <section className="exhibitions-eras">
        <div className="container">
          <span className="section-label">DEUX REGARDS SUR LE TEMPS</span>

          <h2>
            De la mémoire <span>à l’imagination.</span>
          </h2>

          <div className="exhibitions-eras-grid">
            <article className="era-panel historical">
              <span className="era-date">2006 — 2026</span>
              <i className="bi bi-archive"></i>
              <h3>Comprendre notre histoire</h3>
              <p>
                Des événements, des inventions et des découvertes réels,
                documentés et replacés dans leur contexte historique.
              </p>
              <span className="era-badge">FAITS HISTORIQUES</span>
            </article>

            <article className="era-panel prospective">
              <span className="era-date">2027 — 2046</span>
              <i className="bi bi-lightbulb"></i>
              <h3>Imaginer nos futurs</h3>
              <p>
                Des hypothèses, des innovations possibles et des scénarios
                créatifs pour réfléchir au monde de demain.
              </p>
              <span className="era-badge">FICTION PROSPECTIVE</span>
            </article>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container exhibitions-cta">
        <i className="bi bi-hourglass-split"></i>

        <h2>
          Le voyage ne fait <span>que commencer.</span>
        </h2>

        <p>
          Remontez le temps et découvrez les étapes qui ont façonné
          notre présent et inspirent notre avenir.
        </p>

        <Link to="/timeline" className="exhibitions-button">
          Explorer la chronologie
          <i className="bi bi-arrow-right"></i>
        </Link>
      </section>

    </div>
  );
}

export default Exhibitions;