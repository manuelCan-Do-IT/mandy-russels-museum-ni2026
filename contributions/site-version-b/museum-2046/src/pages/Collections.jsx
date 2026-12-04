import { Link } from 'react-router-dom';
import '../styles/collections.css';

const collections = [
  {
    id: 'numerique',
    number: '01',
    title: 'Intelligence artificielle & numérique',
    category: 'LE MONDE DIGITAL',
    description:
      "Des premiers grands bouleversements du numérique aux intelligences artificielles de demain, découvrez comment la technologie transforme notre manière de vivre, de travailler et de communiquer.",
    icon: 'bi-cpu',
    year: '2006 — 2046',
    color: 'blue',
    tags: ['Intelligence artificielle', 'Robotique', 'Internet']
  },
  {
    id: 'sante',
    number: '02',
    title: 'Santé, médecine & vivant',
    category: 'LA SCIENCE DU VIVANT',
    description:
      "Explorez les découvertes qui repoussent les limites de la médecine, de la génétique et de la biologie, et imaginez les possibilités de la santé de demain.",
    icon: 'bi-heart-pulse',
    year: '2006 — 2046',
    color: 'pink',
    tags: ['Biotechnologie', 'Génétique', 'Médecine']
  },
  {
    id: 'planete',
    number: '03',
    title: 'Environnement & énergie',
    category: 'DEMAIN, UNE PLANÈTE DURABLE',
    description:
      "Des énergies renouvelables aux innovations écologiques, découvrez les idées et les technologies qui pourraient contribuer à construire un avenir plus durable.",
    icon: 'bi-globe-americas',
    year: '2006 — 2046',
    color: 'green',
    tags: ['Énergies propres', 'Climat', 'Écologie']
  },
  {
    id: 'espace',
    number: '04',
    title: 'Espace & exploration',
    category: 'AU-DELÀ DE NOS FRONTIÈRES',
    description:
      "Des grandes découvertes astronomiques aux futures explorations spatiales, partez à la rencontre des innovations qui élargissent notre compréhension de l'univers.",
    icon: 'bi-stars',
    year: '2006 — 2046',
    color: 'purple',
    tags: ['Astronomie', 'Exploration', 'Aérospatial']
  },
  {
    id: 'mobilite',
    number: '05',
    title: 'Mobilité & transports',
    category: 'BOUGER AUTREMENT',
    description:
      "Véhicules électriques, transports intelligents et nouvelles formes de déplacement : découvrez comment nos mobilités évoluent et pourraient se réinventer.",
    icon: 'bi-car-front',
    year: '2006 — 2046',
    color: 'orange',
    tags: ['Mobilité électrique', 'Autonomie', 'Transport']
  },
  {
    id: 'sciences',
    number: '06',
    title: 'Sciences & découvertes',
    category: "COMPRENDRE L'INCONNU",
    description:
      "Des avancées scientifiques inattendues aux expériences les plus audacieuses, découvrez les idées qui repoussent les frontières de la connaissance humaine.",
    icon: 'bi-lightbulb',
    year: '2006 — 2046',
    color: 'cyan',
    tags: ['Recherche', 'Physique', 'Innovation']
  }
];

function Collections() {
  return (
    <div className="collections-page">

      {/* HERO */}
      <section className="collections-hero">

        <div className="collections-hero-content">

          <span className="collections-eyebrow">
            <i className="bi bi-grid-3x3-gap"></i>
            LES UNIVERS DU MUSÉE
          </span>

          <h1>
            Six univers.
            <br />
            <span>Des milliers de possibilités.</span>
          </h1>

          <p>
            Chaque innovation raconte une histoire. Explorez nos collections
            et découvrez les inventions, les découvertes et les idées qui
            façonnent notre monde et dessinent celui de demain.
          </p>

          <a href="#collection-list" className="collections-hero-button">
            Explorer les collections
            <i className="bi bi-arrow-down"></i>
          </a>

          <div className="collections-hero-info">
            <span>
              <i className="bi bi-collection"></i>
              06 univers thématiques
            </span>

            <span>
              <i className="bi bi-hourglass-split"></i>
              40 années d'innovation
            </span>
          </div>

        </div>

        <div className="collections-hero-art">

          <div className="collection-orbit orbit-a"></div>
          <div className="collection-orbit orbit-b"></div>
          <div className="collection-orbit orbit-c"></div>

          <div className="collection-art-core">
            <i className="bi bi-boxes"></i>
          </div>

          <div className="collection-floating-icon floating-one">
            <i className="bi bi-cpu"></i>
          </div>

          <div className="collection-floating-icon floating-two">
            <i className="bi bi-stars"></i>
          </div>

          <div className="collection-floating-icon floating-three">
            <i className="bi bi-globe"></i>
          </div>

          <span className="collection-art-label">MUSEUM 2046</span>

        </div>

      </section>

      {/* INTRODUCTION */}
      <section className="collections-intro">

        <div className="collections-intro-heading">
          <span className="collections-section-label">
            UN MUSÉE, SIX DIMENSIONS
          </span>

          <h2>
            Entrez dans les univers
            <br />
            <span>qui changent notre monde.</span>
          </h2>
        </div>

        <p>
          Des technologies qui nous connectent aux découvertes qui nous
          dépassent, chaque collection explore une facette de l'ingéniosité
          humaine. À vous de choisir votre prochaine exploration.
        </p>

      </section>

      {/* COLLECTIONS */}
      <section
        className="collections-list-section"
        id="collection-list"
      >

        <div className="collections-list-header">

          <div>
            <span className="collections-section-label">
              PARCOURS THÉMATIQUES
            </span>

            <h2>Les collections permanentes</h2>
          </div>

          <span className="collections-total">
            01 — 06
          </span>

        </div>

        <div className="collections-grid">

          {collections.map((collection) => (

            <article
              className={'collection-card ' + collection.color}
              id={collection.id}
              key={collection.id}
            >

              <div className="collection-card-top">

                <span className="collection-number">
                  {collection.number}
                </span>

                <span className="collection-card-period">
                  {collection.year}
                </span>

              </div>

              <div className="collection-icon">
                <i className={'bi ' + collection.icon}></i>
              </div>

              <span className="collection-category">
                {collection.category}
              </span>

              <h3>{collection.title}</h3>

              <p>{collection.description}</p>

              <div className="collection-tags">

                {collection.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}

              </div>

              <div className="collection-card-footer">

                <span>Explorer cet univers</span>

                <i className="bi bi-arrow-up-right"></i>

              </div>

            </article>

          ))}

        </div>

      </section>

      {/* LES DEUX ÉPOQUES */}
      <section className="collections-eras">

        <div className="collections-eras-heading">

          <span className="collections-section-label">
            NOTRE SIGNATURE
          </span>

          <h2>
            Entre mémoire
            <br />
            <span>et imagination.</span>
          </h2>

          <p>
            MUSEUM 2046 ne raconte pas seulement ce qui a existé.
            Il explore aussi ce qui pourrait exister.
          </p>

        </div>

        <div className="collections-era-cards">

          <article className="collections-era-card historical">

            <div className="era-card-icon">
              <i className="bi bi-clock-history"></i>
            </div>

            <span>2006 — 2026</span>

            <h3>Les archives du réel</h3>

            <p>
              Des inventions, des découvertes et des aventures humaines
              réellement documentées. Ici, chaque histoire s'appuie sur
              des faits historiques.
            </p>

            <div className="era-indicator">
              <span></span>
              HISTOIRE DOCUMENTÉE
            </div>

          </article>

          <article className="collections-era-card prospective">

            <div className="era-card-icon">
              <i className="bi bi-stars"></i>
            </div>

            <span>2027 — 2046</span>

            <h3>Le laboratoire du futur</h3>

            <p>
              Des scénarios prospectifs, des innovations imaginées et
              des futurs possibles. Ici, notre imagination ouvre
              de nouvelles perspectives.
            </p>

            <div className="era-indicator">
              <span></span>
              FUTURS IMAGINÉS
            </div>

          </article>

        </div>

      </section>

      {/* CTA */}
      <section className="collections-bottom-cta">

        <div className="collections-cta-decoration">
          <i className="bi bi-stars"></i>
        </div>

        <span className="collections-section-label">
          VOTRE EXPLORATION CONTINUE
        </span>

        <h2>
          L'histoire n'est pas terminée.
          <br />
          <span>Le futur vous attend.</span>
        </h2>

        <p>
          Continuez votre voyage à travers les grandes étapes de
          l'innovation humaine.
        </p>

        <Link to="/timeline" className="collections-cta-button">
          Revenir à la chronologie
          <i className="bi bi-arrow-right"></i>
        </Link>

      </section>

    </div>
  );
}

export default Collections;