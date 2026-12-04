import { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/future-challenge.css';

const questions = [
  {
    era: 'HISTOIRE',
    year: '2007',
    question: 'Quelle entreprise a lancé le premier iPhone en 2007 ?',
    answers: ['Samsung', 'Apple', 'Microsoft', 'Nokia'],
    correct: 1,
    explanation:
      "Apple a présenté le premier iPhone en janvier 2007. Il a profondément transformé notre rapport aux téléphones mobiles."
  },
  {
    era: 'HISTOIRE',
    year: '2012',
    question: 'Quelle technologie révolutionnaire permet de modifier l’ADN avec précision ?',
    answers: ['Bluetooth', 'CRISPR-Cas9', 'Wi-Fi 6', 'GPS'],
    correct: 1,
    explanation:
      "CRISPR-Cas9 est une technologie d'édition génétique qui a ouvert de nouvelles perspectives pour la recherche biologique et médicale."
  },
  {
    era: 'HISTOIRE',
    year: '2016',
    question: 'Quelle découverte majeure a été annoncée par la collaboration LIGO en 2016 ?',
    answers: [
      'Une nouvelle planète',
      'Les ondes gravitationnelles',
      'Une nouvelle galaxie',
      'Une forme de vie extraterrestre'
    ],
    correct: 1,
    explanation:
      "LIGO a annoncé en février 2016 la première détection directe des ondes gravitationnelles, initialement observées en septembre 2015."
  },
  {
    era: 'HISTOIRE',
    year: '2022',
    question: 'Quel télescope spatial a livré ses premières images scientifiques en 2022 ?',
    answers: [
      'Hubble',
      'Kepler',
      'James Webb',
      'Spitzer'
    ],
    correct: 2,
    explanation:
      "Le télescope spatial James Webb a dévoilé ses premières images scientifiques en juillet 2022, ouvrant une nouvelle fenêtre sur l'Univers."
  },
  {
    era: 'FUTUR IMAGINÉ',
    year: '2035',
    question: 'Dans notre scénario fictif de 2035, quelle technologie pourrait aider les villes à réduire leur consommation énergétique ?',
    answers: [
      'Des bâtiments intelligents autonomes',
      'Des machines à vapeur',
      'Des téléphones à cadran',
      'Des lampes à pétrole'
    ],
    correct: 0,
    explanation:
      "Dans notre vision prospective, des bâtiments connectés pourraient ajuster automatiquement leur consommation selon les besoins et les ressources disponibles. Il s'agit d'un scénario imaginé."
  },
  {
    era: 'FUTUR IMAGINÉ',
    year: '2046',
    question: 'Dans le futur imaginé par MUSEUM 2046, quel défi pourrait devenir central pour l’humanité ?',
    answers: [
      'Supprimer toute technologie',
      'Vivre sans énergie',
      'Concilier progrès technologique et préservation de la planète',
      'Abandonner toute recherche scientifique'
    ],
    correct: 2,
    explanation:
      "Notre scénario de 2046 imagine une humanité qui cherche à concilier innovation, responsabilité environnementale et progrès collectif. C'est une projection, pas une prédiction."
  }
];

function FutureChallenge() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const question = questions[currentQuestion];

  const handleAnswer = (index) => {
    if (selectedAnswer !== null) return;

    setSelectedAnswer(index);

    if (index === question.correct) {
      setScore((previousScore) => previousScore + 1);
    }
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((previous) => previous + 1);
      setSelectedAnswer(null);
    } else {
      setFinished(true);
    }
  };

  const restartQuiz = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setScore(0);
    setFinished(false);
  };

  const progress = finished
    ? 100
    : ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className="challenge-page">

      <section className="challenge-hero">
        <span className="challenge-badge">
          MUSEUM 2046 · EXPÉRIENCE INTERACTIVE
        </span>

        <h1>
          Le <span>Défi du futur</span>
        </h1>

        <p>
          Six questions pour explorer les grandes innovations
          de notre histoire et imaginer les possibilités de demain.
        </p>

        <div className="challenge-info">
          <span>6 QUESTIONS</span>
          <span>2006 — 2046</span>
          <span>TESTEZ VOS CONNAISSANCES</span>
        </div>
      </section>

      <section className="challenge-container">

        <div className="challenge-progress-header">
          <span>
            {finished
              ? 'EXPÉRIENCE TERMINÉE'
              : `QUESTION ${currentQuestion + 1} / ${questions.length}`}
          </span>

          <span>{Math.round(progress)} %</span>
        </div>

        <div className="challenge-progress">
          <div
            className="challenge-progress-fill"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        {!finished ? (
          <div className="challenge-card">

            <div className="challenge-question-meta">
              <span>{question.era}</span>
              <span>{question.year}</span>
            </div>

            <h2>{question.question}</h2>

            <div className="challenge-answers">
              {question.answers.map((answer, index) => {
                let answerClass = '';

                if (selectedAnswer !== null) {
                  if (index === question.correct) {
                    answerClass = 'correct';
                  } else if (index === selectedAnswer) {
                    answerClass = 'incorrect';
                  }
                }

                return (
                  <button
                    key={index}
                    className={`challenge-answer ${answerClass}`}
                    onClick={() => handleAnswer(index)}
                    disabled={selectedAnswer !== null}
                  >
                    <span className="answer-letter">
                      {String.fromCharCode(65 + index)}
                    </span>

                    <span>{answer}</span>

                    {selectedAnswer !== null &&
                      index === question.correct && (
                        <i className="bi bi-check-circle-fill"></i>
                      )}

                    {selectedAnswer === index &&
                      index !== question.correct && (
                        <i className="bi bi-x-circle-fill"></i>
                      )}
                  </button>
                );
              })}
            </div>

            {selectedAnswer !== null && (
              <div className="challenge-explanation">
                <strong>
                  {selectedAnswer === question.correct
                    ? 'EXCELLENTE RÉPONSE !'
                    : 'PAS TOUT À FAIT !'}
                </strong>

                <p>{question.explanation}</p>

                <button
                  className="challenge-next-btn"
                  onClick={nextQuestion}
                >
                  {currentQuestion === questions.length - 1
                    ? 'Voir mon résultat'
                    : 'Question suivante'}
                  <i className="bi bi-arrow-right"></i>
                </button>
              </div>
            )}

          </div>
        ) : (
          <div className="challenge-result">

            <span className="result-icon">
              <i className="bi bi-trophy-fill"></i>
            </span>

            <span className="result-label">
              VOTRE EXPLORATION EST TERMINÉE
            </span>

            <h2>
              {score === questions.length
                ? 'Explorateur exceptionnel !'
                : score >= 4
                ? 'Excellent explorateur !'
                : score >= 2
                ? 'Belle découverte !'
                : 'Le voyage ne fait que commencer !'}
            </h2>

            <div className="result-score">
              {score}
              <span> / {questions.length}</span>
            </div>

            <p>
              Vous avez obtenu {score} bonne(s) réponse(s) sur{' '}
              {questions.length}.
              Continuez à explorer les inventions qui ont marqué
              notre histoire et celles qui pourraient transformer
              notre avenir.
            </p>

            <div className="result-actions">
              <button onClick={restartQuiz}>
                <i className="bi bi-arrow-repeat"></i>
                Recommencer
              </button>

              <Link to="/collections">
                Explorer les collections
                <i className="bi bi-arrow-right"></i>
              </Link>
            </div>

          </div>
        )}

      </section>

    </div>
  );
}

export default FutureChallenge;