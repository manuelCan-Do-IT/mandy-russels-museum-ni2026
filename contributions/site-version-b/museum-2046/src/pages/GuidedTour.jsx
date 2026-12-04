import { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/guided-tour.css';

const tourStops = [
  {
    year: '2007',
    period: 'ARCHIVES HISTORIQUES',
    title: 'Le monde tient dans une poche',
    subtitle: 'La révolution du smartphone',
    icon: 'bi-phone',
    description:
      'Le lancement du premier iPhone marque un tournant dans l’histoire du téléphone mobile. Les interfaces tactiles et les applications mobiles vont progressivement transformer nos usages.',
    discovery: 'Une nouvelle manière de communiquer et d’accéder à Internet.',
    color: 'history',
  },
  {
    year: '2012',
    period: 'ARCHIVES HISTORIQUES',
    title: 'Modifier le vivant',
    subtitle: 'La révolution CRISPR-Cas9',
    icon: 'bi-dna',
    description:
      'Les travaux de Jennifer Doudna et Emmanuelle Charpentier contribuent au développement de CRISPR-Cas9, une technologie qui ouvre de nouvelles perspectives pour l’édition du génome.',
    discovery: 'Une avancée majeure pour la recherche génétique.',
    color: 'history',
  },
  {
    year: '2015',
    period: 'ARCHIVES HISTORIQUES',
    title: 'Écouter l’univers',
    subtitle: 'La découverte des ondes gravitationnelles',
    icon: 'bi-stars',
    description:
      'La collaboration LIGO annonce la première détection directe d’ondes gravitationnelles, confirmant une prédiction majeure de la relativité générale.',
    discovery: 'Une nouvelle fenêtre pour observer l’univers.',
    color: 'history',
  },
  {
    year: '2022',
    period: 'ARCHIVES HISTORIQUES',
    title: 'L’intelligence artificielle entre dans le quotidien',
    subtitle: 'Une nouvelle ère numérique',
    icon: 'bi-robot',
    description:
      'Le télescope spatial James Webb dévoile ses premières images scientifiques et ChatGPT est rendu public. Deux événements qui illustrent les possibilités nouvelles de la science et du numérique.',
    discovery: 'De nouvelles perspectives pour explorer et comprendre le monde.',
    color: 'history',
  },
  {
    year: '2035',
    period: 'SCÉNARIO FICTIF',
    title: 'Les villes deviennent intelligentes',
    subtitle: 'Une nouvelle organisation urbaine',
    icon: 'bi-buildings',
    description:
      'Imaginons des villes dans lesquelles les bâtiments communiquent avec les réseaux énergétiques, optimisent leurs consommations et partagent leurs ressources.',
    discovery: 'Un futur possible fondé sur la coopération et la sobriété énergétique.',
    color: 'future',
  },
  {
    year: '2046',
    period: 'SCÉNARIO FICTIF',
    title: 'L’humanité explore de nouveaux horizons',
    subtitle: 'Le musée des futurs possibles',
    icon: 'bi-rocket-takeoff',
    description:
      'Dans notre vision de 2046, les innovations scientifiques, environnementales et technologiques ouvrent de nouvelles possibilités pour l’humanité.',
    discovery: 'Le futur reste à inventer. Quelle sera votre contribution ?',
    color: 'future',
  },
];

function GuidedTour() {
  const [currentStep, setCurrentStep] = useState(0);

  const activeStop = tourStops[currentStep];
  const progress = ((currentStep + 1) / tourStops.length) * 100;

  const nextStep = () => {
    setCurrentStep((previous) =>
      Math.min(previous + 1, tourStops.length - 1)
    );
  };

  const previousStep = () => {
    setCurrentStep((previous) => Math.max(previous - 1, 0));
  };

  const restartTour = () => {
    setCurrentStep(0);
  };

  return (
    <div className="guided-tour-page">

      {/* HERO */}
      <section className="guided-tour-hero">
        <div className="guided-tour-hero-decoration"></div>

        <div className="container guided-tour-hero-content">
          <span className="guided-tour-eyebrow">
            <i className="bi bi-compass"></i>
            EXPÉRIENCE IMMERSIVE
          </span>

          <h1>
            Votre voyage à travers <span>40 ans d’innovation.</span>
          </h1>

          <p>
            Prenez place, ouvrez les portes du temps et laissez-vous guider
            à travers les découvertes qui ont transformé notre monde et les
            futurs que nous pouvons imaginer.
          </p>

          <a href="#start-tour" className="guided-tour-start">
            Commencer la visite
            <i className="bi bi-arrow-down"></i>
          </a>
        </div>
      </section>

      {/* PARCOURS */}
      <section className="container guided-tour-section" id="start-tour">

        <div className="guided-tour-heading">
          <span className="section-label">VOTRE PARCOURS</span>
          <h2>Le voyage dans le temps commence ici.</h2>
          <p>
            Six étapes pour explorer les grandes transformations de notre
            époque et découvrir les possibilités de demain.
          </p>
        </div>

        {/* PROGRESSION */}
        <div className="tour-progress-container">
          <div className="tour-progress-info">
            <span>PROGRESSION DE LA VISITE</span>
            <strong>
              ÉTAPE {currentStep + 1} / {tourStops.length}
            </strong>
          </div>

          <div
            className="tour-progress-track"
            role="progressbar"
            aria-valuenow={currentStep + 1}
            aria-valuemin="1"
            aria-valuemax={tourStops.length}
            aria-label="Progression de la visite"
          >
            <div
              className="tour-progress-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* ÉTAPE ACTIVE */}
        <article className={`tour-stop-card ${activeStop.color}`}>

          <div className="tour-stop-visual">
            <span className="tour-stop-year">{activeStop.year}</span>

            <div className="tour-stop-orbit"></div>

            <div className="tour-stop-icon">
              <i className={`bi ${activeStop.icon}`}></i>
            </div>

            <span className="tour-stop-index">
              0{currentStep + 1}
            </span>
          </div>

          <div className="tour-stop-content">

            <span className="tour-stop-period">
              <i className="bi bi-circle-fill"></i>
              {activeStop.period}
            </span>

            <h3>{activeStop.title}</h3>

            <h4>{activeStop.subtitle}</h4>

            <p>{activeStop.description}</p>

            <div className="tour-discovery">
              <i className="bi bi-lightbulb"></i>

              <div>
                <span>À RETENIR</span>
                <p>{activeStop.discovery}</p>
              </div>
            </div>

          </div>
        </article>

        {/* NAVIGATION */}
        <div className="tour-navigation">

          <button
            type="button"
            className="tour-previous"
            onClick={previousStep}
            disabled={currentStep === 0}
          >
            <i className="bi bi-arrow-left"></i>
            Précédent
          </button>

          {currentStep < tourStops.length - 1 ? (
            <button
              type="button"
              className="tour-next"
              onClick={nextStep}
            >
              Étape suivante
              <i className="bi bi-arrow-right"></i>
            </button>
          ) : (
            <button
              type="button"
              className="tour-next"
              onClick={restartTour}
            >
              Recommencer la visite
              <i className="bi bi-arrow-repeat"></i>
            </button>
          )}

        </div>

        {/* REPÈRES CHRONOLOGIQUES */}
        <div className="tour-timeline">
          {tourStops.map((stop, index) => (
            <button
              type="button"
              key={stop.year}
              className={`tour-timeline-point ${
                index === currentStep ? 'active' : ''
              } ${stop.color}`}
              onClick={() => setCurrentStep(index)}
              aria-label={`Aller à l'étape ${index + 1} : ${stop.year}`}
              aria-current={index === currentStep ? 'step' : undefined}
            >
              <span className="tour-point-dot"></span>
              <span className="tour-point-year">{stop.year}</span>
            </button>
          ))}
        </div>

      </section>

      {/* FIN DE VISITE */}
      <section className="container guided-tour-ending">
        <div className="tour-ending-icon">
          <i className="bi bi-infinity"></i>
        </div>

        <span className="section-label">LE FUTUR VOUS APPARTIENT</span>

        <h2>
          Et maintenant, <span>quelle histoire allons-nous écrire ?</span>
        </h2>

        <p>
          Chaque innovation commence par une idée. À vous d'explorer les
          collections et les expositions qui racontent cette aventure.
        </p>

        <div className="tour-ending-buttons">
          <Link to="/collections">
            Découvrir les collections
            <i className="bi bi-arrow-right"></i>
          </Link>

          <Link to="/exhibitions">
            Voir les expositions
            <i className="bi bi-arrow-right"></i>
          </Link>
        </div>
      </section>

    </div>
  );
}

export default GuidedTour;