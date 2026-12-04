import { Link } from 'react-router-dom';
import '../styles/inventors.css';

const inventors = [
  {
    name: 'Jennifer Doudna',
    role: 'Biochimiste',
    year: '2020',
    period: 'history',
    category: 'SCIENCES & VIVANT',
    icon: 'bi-dna',
    image: 'JD',
    title: 'Révolutionner la génétique',
    description:
      'Ses travaux sur CRISPR-Cas9, menés avec Emmanuelle Charpentier, ont contribué à transformer l’édition du génome.',
    achievement: 'Prix Nobel de chimie 2020',
    tags: ['Génétique', 'Biotechnologie'],
  },
  {
    name: 'Katalin Karikó',
    role: 'Biochimiste',
    year: '2023',
    period: 'history',
    category: 'SANTÉ & MÉDECINE',
    icon: 'bi-heart-pulse',
    image: 'KK',
    title: 'Faire avancer les vaccins à ARN messager',
    description:
      'Ses recherches sur les modifications de l’ARN messager ont joué un rôle essentiel dans le développement des vaccins à ARNm.',
    achievement: 'Prix Nobel de médecine 2023',
    tags: ['ARN messager', 'Médecine'],
  },
  {
    name: 'Demis Hassabis',
    role: 'Chercheur en intelligence artificielle',
    year: '2024',
    period: 'history',
    category: 'INTELLIGENCE ARTIFICIELLE',
    icon: 'bi-cpu',
    image: 'DH',
    title: 'Comprendre les structures du vivant',
    description:
      'Avec son équipe, il a contribué au développement d’AlphaFold, un système d’intelligence artificielle capable de prédire les structures des protéines.',
    achievement: 'Prix Nobel de chimie 2024',
    tags: ['IA', 'Biologie'],
  },
  {
    name: 'Aïna Kérou',
    role: 'Ingénieure en bioénergie',
    year: '2032',
    period: 'future',
    category: 'ÉNERGIE & ENVIRONNEMENT',
    icon: 'bi-sun',
    image: 'AK',
    title: 'Transformer les déchets en énergie',
    description:
      'Dans ce scénario fictif, cette ingénieure imagine un système capable de transformer les déchets organiques des villes en énergie locale.',
    achievement: 'Personnage fictif — Projection 2032',
    tags: ['Énergie propre', 'Économie circulaire'],
  },
  {
    name: 'Noah Elian',
    role: 'Roboticien',
    year: '2038',
    period: 'future',
    category: 'ROBOTIQUE',
    icon: 'bi-robot',
    image: 'NE',
    title: 'Créer des robots au service de l’humain',
    description:
      'Dans notre futur imaginé, il développe des robots capables d’assister les personnes âgées tout en respectant leur autonomie.',
    achievement: 'Personnage fictif — Projection 2038',
    tags: ['Robotique', 'Assistance'],
  },
  {
    name: 'Maya Solène',
    role: 'Architecte spatiale',
    year: '2046',
    period: 'future',
    category: 'ESPACE & EXPLORATION',
    icon: 'bi-stars',
    image: 'MS',
    title: 'Imaginer les habitats de demain',
    description:
      'Dans cette vision fictive de 2046, elle conçoit des habitats autonomes destinés aux futures missions humaines sur la Lune.',
    achievement: 'Personnage fictif — Projection 2046',
    tags: ['Espace', 'Habitat autonome'],
  },
];

function Inventors() {
  return (
    <div className="inventors-page">

      {/* HERO */}
      <section className="inventors-hero">
        <div className="inventors-hero-glow"></div>

        <div className="container inventors-hero-content">
          <span className="inventors-eyebrow">
            <i className="bi bi-person-workspace"></i>
            GALERIE DES VISIONNAIRES
          </span>

          <h1>
            Derrière chaque <span>révolution</span>, une idée.
          </h1>

          <p>
            Ils ont osé imaginer l’impossible. Découvrez les femmes et les
            hommes qui transforment notre monde, et ceux qui pourraient
            façonner celui de demain.
          </p>

          <div className="inventors-hero-stats">
            <div>
              <strong>2006</strong>
              <span>Premières archives</span>
            </div>

            <div className="inventors-stat-line"></div>

            <div>
              <strong>2046</strong>
              <span>Futurs possibles</span>
            </div>

            <div className="inventors-stat-line"></div>

            <div>
              <strong>∞</strong>
              <span>Idées à découvrir</span>
            </div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="inventors-intro container">
        <div>
          <span className="section-label">LES ESPRITS QUI CHANGENT LE MONDE</span>
          <h2>
            L’innovation commence <span>par une personne.</span>
          </h2>
        </div>

        <p>
          Chercheurs, ingénieurs, inventeurs ou rêveurs : chaque grande
          transformation naît d'une question, d'une expérience ou d'une
          intuition. Cette galerie célèbre leur imagination.
        </p>
      </section>

      {/* FILTRES */}
      <section className="inventors-gallery container">
        <div className="inventors-gallery-heading">
          <div>
            <span className="section-label">COLLECTION PERMANENTE</span>
            <h2>Les visages de l'innovation</h2>
          </div>

          <span className="inventors-count">
            {inventors.length} PORTRAITS
          </span>
        </div>

        <div className="inventors-grid">
          {inventors.map((inventor, index) => (
            <article
              className={`inventor-card ${inventor.period}`}
              key={inventor.name}
              style={{ '--card-index': index }}
            >
              <div className="inventor-card-top">
                <span className="inventor-category">
                  {inventor.category}
                </span>

                <span className="inventor-year">
                  {inventor.year}
                </span>
              </div>

              <div className="inventor-portrait">
                <div className="inventor-portrait-orbit"></div>

                <div className="inventor-avatar">
                  <span>{inventor.image}</span>
                </div>

                <div className="inventor-icon">
                  <i className={`bi ${inventor.icon}`}></i>
                </div>
              </div>

              <div className="inventor-card-content">
                <span className="inventor-role">{inventor.role}</span>

                <h3>{inventor.name}</h3>

                <h4>{inventor.title}</h4>

                <p>{inventor.description}</p>

                <div className="inventor-tags">
                  {inventor.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>

                <div className="inventor-achievement">
                  <i className="bi bi-award"></i>
                  <span>{inventor.achievement}</span>
                </div>
              </div>

              <div className="inventor-card-footer">
                <span>
                  {inventor.period === 'history'
                    ? 'ARCHIVES HISTORIQUES'
                    : 'FUTUR IMAGINÉ'}
                </span>

                <i className="bi bi-arrow-up-right"></i>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* NOTE HISTORIQUE */}
      <section className="inventors-note container">
        <div className="inventors-note-icon">
          <i className="bi bi-info-circle"></i>
        </div>

        <div>
          <h3>Histoire réelle ou futur imaginé ?</h3>

          <p>
            Les personnalités présentées dans les archives 2006–2026 sont
            réelles. Les personnages de la période 2027–2046 sont fictifs :
            ils illustrent des scénarios possibles et ne représentent pas
            des événements historiques.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="inventors-cta container">
        <span className="section-label">POURSUIVEZ L'EXPLORATION</span>

        <h2>
          Une invention mérite <span>une histoire.</span>
        </h2>

        <p>
          Découvrez les grandes innovations qui ont façonné ces quarante
          années.
        </p>

        <Link to="/timeline" className="inventors-cta-button">
          Explorer la chronologie
          <i className="bi bi-arrow-right"></i>
        </Link>
      </section>

    </div>
  );
}

export default Inventors;