import { useState, useEffect } from 'react'
import confetti from 'canvas-confetti'
import './index.css'

// Icons components
const MathIcon = () => (
  <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
  </svg>
)

const ConjugaisonIcon = () => (
  <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
)

const HomeIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
)

// Token visual component for math help
const Tokens = ({ count, color = "bg-blue-500" }) => (
  <div className="flex flex-wrap gap-1 justify-center my-2">
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className={`w-6 h-6 rounded-full ${color} shadow-md transform hover:scale-110 transition-transform`} />
    ))}
  </div>
)

// Math Help Bubble
const MathHelpBubble = ({ num1, num2, onClose }) => (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
    <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl animate-bounce-in">
      <h3 className="text-xl font-bold text-purple-600 mb-4 text-center">💡 Aide au calcul</h3>
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-4 mb-4">
        <p className="text-center text-gray-700 mb-3 font-semibold">
          {num1} + {num2} = ?
        </p>
        <div className="flex items-center justify-center gap-4">
          <div className="text-center">
            <p className="text-sm text-gray-500 mb-1">{num1}</p>
            <Tokens count={num1} color="bg-blue-500" />
          </div>
          <span className="text-2xl font-bold text-purple-600">+</span>
          <div className="text-center">
            <p className="text-sm text-gray-500 mb-1">{num2}</p>
            <Tokens count={num2} color="bg-green-500" />
          </div>
        </div>
        <div className="border-t-2 border-dashed border-purple-300 my-4" />
        <div className="text-center">
          <p className="text-sm text-gray-500 mb-1">Total : {num1 + num2}</p>
          <Tokens count={num1 + num2} color="bg-purple-500" />
        </div>
      </div>
      <p className="text-center text-gray-600 text-sm mb-4">
        Compte tous les jetons ensemble ! 🧮
      </p>
      <button
        onClick={onClose}
        className="w-full bg-gradient-to-r from-purple-500 to-blue-500 text-white py-3 rounded-xl font-bold hover:from-purple-600 hover:to-blue-600 transition-all"
      >
        J'ai compris ! ✨
      </button>
    </div>
  </div>
)

// Main Menu Component
const MainMenu = ({ onSelectMath, onSelectConjugaison, score }) => (
  <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex flex-col items-center justify-center p-4">
    <div className="text-center mb-8">
      <h1 className="text-4xl md:text-5xl font-bold text-white mb-2 drop-shadow-lg">
        🎮 LudoApprentissage
      </h1>
      <p className="text-white/80 text-lg">Choisis ton aventure !</p>
      {score > 0 && (
        <div className="mt-4 bg-white/20 backdrop-blur-sm rounded-full px-6 py-2 inline-block">
          <span className="text-white font-bold">⭐ Score total : {score}</span>
        </div>
      )}
    </div>

    <div className="flex flex-col md:flex-row gap-6">
      <button
        onClick={onSelectMath}
        className="group bg-white rounded-3xl p-8 shadow-2xl hover:shadow-3xl transform hover:-translate-y-2 transition-all duration-300 hover:scale-105"
      >
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl mb-4 group-hover:rotate-12 transition-transform">
            <MathIcon />
            <span className="text-white text-3xl absolute">+</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Mathématiques</h2>
          <p className="text-gray-500 mt-2">Additions amusantes</p>
        </div>
      </button>

      <button
        onClick={onSelectConjugaison}
        className="group bg-white rounded-3xl p-8 shadow-2xl hover:shadow-3xl transform hover:-translate-y-2 transition-all duration-300 hover:scale-105"
      >
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl mb-4 group-hover:rotate-12 transition-transform">
            <ConjugaisonIcon />
            <span className="text-white text-2xl absolute">📝</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Conjugaison</h2>
          <p className="text-gray-500 mt-2">Verbes en -ER</p>
        </div>
      </button>
    </div>
  </div>
)

// Math Exercise Component
const MathExercise = ({ onBack, onScoreUpdate }) => {
  const [num1, setNum1] = useState(0)
  const [num2, setNum2] = useState(0)
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [showHelp, setShowHelp] = useState(false)
  const [streak, setStreak] = useState(0)
  const [questionsAnswered, setQuestionsAnswered] = useState(0)

  const generateNumbers = () => {
    setNum1(Math.floor(Math.random() * 10) + 1)
    setNum2(Math.floor(Math.random() * 10) + 1)
    setAnswer('')
    setFeedback(null)
  }

  useEffect(() => {
    generateNumbers()
  }, [])

  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const correctAnswer = num1 + num2
    const userAnswer = parseInt(answer)

    if (userAnswer === correctAnswer) {
      setFeedback('correct')
      const newStreak = streak + 1
      setStreak(newStreak)
      setQuestionsAnswered(questionsAnswered + 1)
      onScoreUpdate(10)

      if (newStreak % 5 === 0) {
        triggerConfetti()
      }

      setTimeout(() => {
        generateNumbers()
      }, 1500)
    } else {
      setFeedback('incorrect')
      setStreak(0)
      setShowHelp(true)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700 flex flex-col items-center justify-center p-4">
      <button
        onClick={onBack}
        className="absolute top-4 left-4 bg-white/20 hover:bg-white/30 text-white p-3 rounded-full transition-all"
      >
        <HomeIcon />
      </button>

      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-white mb-2">🔢 Additions</h2>
        <div className="flex gap-4 justify-center">
          <div className="bg-white/20 backdrop-blur-sm rounded-full px-4 py-2">
            <span className="text-white font-bold">🔥 Série : {streak}</span>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-full px-4 py-2">
            <span className="text-white font-bold">📊 Questions : {questionsAnswered}</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-8 shadow-2xl max-w-md w-full">
        <div className="text-center mb-6">
          <div className="text-6xl font-bold text-gray-800 mb-4">
            {num1} + {num2} = ?
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="number"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            className={`w-full text-center text-4xl font-bold py-4 rounded-2xl border-4 transition-all ${
              feedback === 'correct' ? 'border-green-500 bg-green-50' :
              feedback === 'incorrect' ? 'border-red-500 bg-red-50' :
              'border-gray-200 focus:border-blue-500'
            }`}
            placeholder="?"
            autoFocus
          />

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-4 rounded-2xl font-bold text-xl hover:from-blue-600 hover:to-indigo-700 transition-all"
          >
            Valider ✓
          </button>
        </form>

        {feedback === 'correct' && (
          <div className="mt-4 text-center text-green-600 font-bold text-xl animate-bounce">
            🎉 Bravo ! C'est correct !
          </div>
        )}

        {feedback === 'incorrect' && (
          <div className="mt-4 text-center text-red-600 font-bold">
            🤔 Essaie encore ! Regarde l'aide ci-dessous.
          </div>
        )}

        {streak > 0 && streak % 5 === 0 && feedback === 'correct' && (
          <div className="mt-4 text-center text-purple-600 font-bold text-lg animate-pulse">
            🌟 Super série de {streak} ! Tu gères !
          </div>
        )}
      </div>

      {showHelp && (
        <MathHelpBubble
          num1={num1}
          num2={num2}
          onClose={() => setShowHelp(false)}
        />
      )}
    </div>
  )
}

// Conjugaison Exercise Component
const ConjugaisonExercise = ({ onBack, onScoreUpdate }) => {
  const verbs = [
    { infinitive: 'parler', meaning: 'parler' },
    { infinitive: 'manger', meaning: 'manger' },
    { infinitive: 'jouer', meaning: 'jouer' },
    { infinitive: 'danser', meaning: 'danser' },
    { infinitive: 'chanter', meaning: 'chanter' },
    { infinitive: 'travailler', meaning: 'travailler' },
    { infinitive: 'regarder', meaning: 'regarder' },
    { infinitive: 'écouter', meaning: 'écouter' },
    { infinitive: 'aimer', meaning: 'aimer' },
    { infinitive: 'habiter', meaning: 'habiter' },
  ]

  const subjects = ['Je', 'Tu', 'Il/Elle', 'Nous', 'Vous', 'Ils/Elles']

  const conjugations = {
    'Je': 'e',
    'Tu': 'es',
    'Il/Elle': 'e',
    'Nous': 'ons',
    'Vous': 'ez',
    'Ils/Elles': 'ent'
  }

  const [currentVerb, setCurrentVerb] = useState(null)
  const [currentSubject, setCurrentSubject] = useState('')
  const [userAnswer, setUserAnswer] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [streak, setStreak] = useState(0)
  const [questionsAnswered, setQuestionsAnswered] = useState(0)
  const [showHint, setShowHint] = useState(false)

  const generateQuestion = () => {
    const verb = verbs[Math.floor(Math.random() * verbs.length)]
    const subject = subjects[Math.floor(Math.random() * subjects.length)]
    setCurrentVerb(verb)
    setCurrentSubject(subject)
    setUserAnswer('')
    setFeedback(null)
    setShowHint(false)
  }

  useEffect(() => {
    generateQuestion()
  }, [])

  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    })
  }

  const getCorrectAnswer = () => {
    const stem = currentVerb.infinitive.slice(0, -2)
    return stem + conjugations[currentSubject]
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const correctAnswer = getCorrectAnswer()

    if (userAnswer.toLowerCase().trim() === correctAnswer.toLowerCase()) {
      setFeedback('correct')
      const newStreak = streak + 1
      setStreak(newStreak)
      setQuestionsAnswered(questionsAnswered + 1)
      onScoreUpdate(15)

      if (newStreak % 5 === 0) {
        triggerConfetti()
      }

      setTimeout(() => {
        generateQuestion()
      }, 1500)
    } else {
      setFeedback('incorrect')
      setStreak(0)
      setShowHint(true)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-500 via-emerald-600 to-teal-700 flex flex-col items-center justify-center p-4">
      <button
        onClick={onBack}
        className="absolute top-4 left-4 bg-white/20 hover:bg-white/30 text-white p-3 rounded-full transition-all"
      >
        <HomeIcon />
      </button>

      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-white mb-2">📝 Conjugaison</h2>
        <p className="text-white/80 mb-4">Présent de l'indicatif - Verbes en -ER</p>
        <div className="flex gap-4 justify-center">
          <div className="bg-white/20 backdrop-blur-sm rounded-full px-4 py-2">
            <span className="text-white font-bold">🔥 Série : {streak}</span>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-full px-4 py-2">
            <span className="text-white font-bold">📊 Questions : {questionsAnswered}</span>
          </div>
        </div>
      </div>

      {currentVerb && (
        <div className="bg-white rounded-3xl p-8 shadow-2xl max-w-md w-full">
          <div className="text-center mb-6">
            <div className="bg-gradient-to-r from-green-100 to-emerald-100 rounded-2xl p-4 mb-4">
              <p className="text-gray-600 mb-1">Conjugue le verbe :</p>
              <p className="text-3xl font-bold text-green-700">{currentVerb.infinitive.toUpperCase()}</p>
            </div>

            <div className="text-2xl font-bold text-gray-800">
              {currentSubject} ___
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              className={`w-full text-center text-3xl font-bold py-4 rounded-2xl border-4 transition-all ${
                feedback === 'correct' ? 'border-green-500 bg-green-50' :
                feedback === 'incorrect' ? 'border-red-500 bg-red-50' :
                'border-gray-200 focus:border-green-500'
              }`}
              placeholder="écris le verbe conjugué"
              autoFocus
            />

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 rounded-2xl font-bold text-xl hover:from-green-600 hover:to-emerald-700 transition-all"
            >
              Valider ✓
            </button>
          </form>

          {feedback === 'correct' && (
            <div className="mt-4 text-center text-green-600 font-bold text-xl animate-bounce">
              🎉 Excellent ! Tu es un pro !
            </div>
          )}

          {feedback === 'incorrect' && (
            <div className="mt-4 text-center text-red-600 font-bold">
              🤔 Pas tout à fait...
            </div>
          )}

          {showHint && (
            <div className="mt-4 bg-yellow-50 border-2 border-yellow-300 rounded-xl p-4">
              <p className="text-center text-yellow-800 font-semibold mb-2">💡 Astuce :</p>
              <p className="text-center text-yellow-700">
                La bonne réponse était : <strong>{getCorrectAnswer()}</strong>
              </p>
              <p className="text-center text-yellow-600 text-sm mt-2">
                Rappel : {currentSubject} + {currentVerb.infinitive.slice(0, -2)}{conjugations[currentSubject]}
              </p>
              <button
                onClick={generateQuestion}
                className="w-full mt-4 bg-yellow-500 text-white py-2 rounded-xl font-bold hover:bg-yellow-600 transition-all"
              >
                Question suivante →
              </button>
            </div>
          )}

          {streak > 0 && streak % 5 === 0 && feedback === 'correct' && (
            <div className="mt-4 text-center text-emerald-600 font-bold text-lg animate-pulse">
              🌟 Incroyable série de {streak} ! Continue !
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Main App
function App() {
  const [currentView, setCurrentView] = useState('menu')
  const [totalScore, setTotalScore] = useState(0)

  const handleScoreUpdate = (points) => {
    setTotalScore(prev => prev + points)
  }

  return (
    <div className="font-sans">
      {currentView === 'menu' && (
        <MainMenu
          onSelectMath={() => setCurrentView('math')}
          onSelectConjugaison={() => setCurrentView('conjugaison')}
          score={totalScore}
        />
      )}
      {currentView === 'math' && (
        <MathExercise
          onBack={() => setCurrentView('menu')}
          onScoreUpdate={handleScoreUpdate}
        />
      )}
      {currentView === 'conjugaison' && (
        <ConjugaisonExercise
          onBack={() => setCurrentView('menu')}
          onScoreUpdate={handleScoreUpdate}
        />
      )}
    </div>
  )
}

export default App
