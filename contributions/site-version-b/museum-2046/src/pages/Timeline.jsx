
import { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/timeline.css';

const events = [
  {
    year: 2007,
    title: "L'iPhone transforme le téléphone",
    category: 'Numérique',
    icon: 'bi-phone',
    type: 'history',
    description:
      "Le lancement du premier iPhone marque un tournant dans l'histoire du téléphone mobile et transforme progressivement nos usages numériques.",
  },
  {
    year: 2009,
    title: 'La naissance du Bitcoin',
    category: 'Finance & numérique',
    icon: 'bi-currency-bitcoin',
    type: 'history',
    description:
      "Le réseau Bitcoin entre en fonctionnement et ouvre une nouvelle voie dans l'histoire des monnaies numériques décentralisées.",
  },
  {
    year: 2012,
    title: 'CRISPR révolutionne la génétique',
    category: 'Santé & vivant',
    icon: 'bi-dna',
    type: 'history',
    description:
      "Les travaux sur CRISPR-Cas9 ouvrent de nouvelles perspectives pour modifier l'ADN avec précision.",
  },
  {
    year: 2015,
    title: 'Les ondes gravitationnelles détectées',
    category: 'Espace & sciences',
    icon: 'bi-stars',
    type: 'history',
    description:
      "La collaboration LIGO réalise la première détection directe d'ondes gravitationnelles.",
  },
  {
    year: 2019,
    title: 'Le premier trou noir photographié',
    category: 'Espace & sciences',
    icon: 'bi-circle',
    type: 'history',
    description:
      "L'Event Horizon Telescope dévoile la première image de l'ombre d'un trou noir.",
  },
  {
    year: 2022,
    title: 'Le télescope James-Webb dévoile ses images',
    category: 'Espace & sciences',
    icon: 'bi-telescope',
    type: 'history',
    description:
      "Le télescope spatial James-Webb présente ses premières images scientifiques.",
  },
  {
    year: 2022,
    title: "L'intelligence artificielle conversationnelle",
    category: 'Intelligence artificielle',
    icon: 'bi-robot',
    type: 'history',
    description:
      "Le lancement public de ChatGPT popularise les intelligences artificielles conversationnelles auprès du grand public.",
  },
  {
    year: 2030,
    title: 'Les villes à énergie positive',
    category: 'Planète & énergie',
    icon: 'bi-buildings',
    type: 'future',
    description:
      "Et si les villes produisaient davantage d'énergie qu'elles n'en consomment grâce aux bâtiments intelligents et aux réseaux énergétiques autonomes ?",
  },
  {
    year: 2035,
    title: 'La médecine prédictive personnalisée',
    category: 'Santé & vivant',
    icon: 'bi-heart-pulse',
    type: 'future',
    description:
      "Un scénario imagine des traitements personnalisés capables d'anticiper certains risques grâce à l'analyse de données biologiques.",
  },
  {
    year: 2040,
    title: 'Les transports autonomes interconnectés',
    category: 'Mobilité',
    icon: 'bi-car-front',
    type: 'future',
    description:
      "Dans ce futur possible, les transports communiquent entre eux pour fluidifier les déplacements et réduire les accidents.",
  },
  {
    year: 2046,
    title: 'Une nouvelle relation entre humains et machines',
    category: 'Intelligence artificielle',
    icon: 'bi-cpu',
    type: 'future',
    description:
      "Une projection imagine des assistants intelligents intégrés à notre quotidien, capables de collaborer avec les humains.",
  },
];

function Timeline() {
  const [period, setPeriod] = useState('all');

  const filteredEvents = events.filter(function (event) {
    if (period === 'history') {
      return event.type === 'history';
    }

    if (period === 'future') {
      return event.type === 'future';
    }

    return true;
  });

  return (
    <div className="timeline-page">

      {/* HERO */}
      <section className="timeline-hero">
        <div className="timeline-hero-content">

          <span className="timeline-eyebrow">
            <i className="bi bi-hourglass-split"></i>
            EXPLORATION TEMPORELLE
          </span>

          <h1>
            40 ans qui ont
            <br />
            <span>changé le monde.</span>
          </h1>

          <p>
            Des inventions qui ont marqué notre histoire aux innovations
            qui pourraient transformer notre avenir, explorez quatre
            décennies d'imagination humaine.
          </p>

          <div className="timeline-hero-stats">
            <div>
              <strong>2006</strong>
              <span>Le début du voyage</span>
            </div>

            <div>
              <strong>2046</strong>
              <span>Notre horizon</span>
            </div>

            <div>
              <strong>40</strong>
              <span>Années d'innovation</span>
            </div>
          </div>

        </div>

        <div className="timeline-visual">
          <div className="time-orbit orbit-one"></div>
          <div className="time-orbit orbit-two"></div>
          <div className="time-orbit orbit-three"></div>

          <div className="time-core">
            <i className="bi bi-hourglass-split"></i>
            <span>2046</span>
          </div>

          <span className="orbit-year year-one">2006</span>
          <span className="orbit-year year-two">2026</span>
          <span className="orbit-year year-three">2046</span>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="timeline-intro">

        <div>
          <span className="section-label">LES ARCHIVES DU TEMPS</span>
          <h2>Une histoire. Deux perspectives.</h2>
        </div>

        <p>
          Nous séparons les innovations réellement documentées des
          scénarios imaginés pour demain. L'histoire mérite des faits.
          Le futur mérite notre imagination.
        </p>

      </section>

      {/* EXPLORATEUR */}
      <section className="timeline-explorer">

        <div className="timeline-controls">

          <button
            className={period === 'all' ? 'active' : ''}
            onClick={() => setPeriod('all')}
          >
            Tout explorer
          </button>

          <button
            className={period === 'history' ? 'active' : ''}
            onClick={() => setPeriod('history')}
          >
            <i className="bi bi-clock-history"></i>
            2006 — 2026 · Histoire
          </button>

          <button
            className={period === 'future' ? 'active' : ''}
            onClick={() => setPeriod('future')}
          >
            <i className="bi bi-stars"></i>
            2027 — 2046 · Futurs possibles
          </button>

        </div>

        {/* FRISE CHRONOLOGIQUE */}
        <div className="timeline-track">

          {filteredEvents.map(function (event) {
            return (
              <article
                className={'timeline-event ' + event.type}
                key={event.year + '-' + event.title}
              >

                <div className="timeline-marker">
                  <span></span>
                </div>

                <div className="timeline-card">

                  <div className="timeline-card-top">

                    <span className="timeline-year">
                      {event.year}
                    </span>

                    <span className={'event-status ' + event.type}>
                      {event.type === 'history'
                        ? 'FAIT HISTORIQUE'
                        : 'FUTUR IMAGINÉ'}
                    </span>

                  </div>

                  <div className="timeline-card-icon">
                    <i className={'bi ' + event.icon}></i>
                  </div>

                  <span className="timeline-category">
                    {event.category}
                  </span>

                  <h3>{event.title}</h3>

                  <p>{event.description}</p>

                  <div className="timeline-card-footer">

                    <span>
                      {event.type === 'history'
                        ? 'Archives historiques'
                        : 'Scénario prospectif'}
                    </span>

                    <i className="bi bi-arrow-up-right"></i>

                  </div>

                </div>

              </article>
            );
          })}

        </div>

        {filteredEvents.length === 0 && (
          <p className="timeline-empty">
            Aucun événement à afficher pour cette période.
          </p>
        )}

      </section>

      {/* CONCLUSION */}
      <section className="timeline-conclusion">

        <span className="section-label">LE TEMPS CONTINUE</span>

        <h2>
          Le prochain grand tournant
          <br />
          <span>n'a peut-être pas encore eu lieu.</span>
        </h2>

        <p>
          Les idées d'aujourd'hui peuvent devenir les innovations de demain.
          À vous d'imaginer la suite de l'histoire.
        </p>

        <Link to="/collections" className="timeline-cta">
          Découvrir les collections
          <i className="bi bi-arrow-right"></i>
        </Link>

      </section>

    </div>
  );
}

export default Timeline;