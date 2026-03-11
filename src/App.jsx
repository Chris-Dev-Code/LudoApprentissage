import { useState, useEffect, useRef } from 'react'
import confetti from 'canvas-confetti'
import './index.css'

// ============================================
// CONFIGURATION DU JEU
// ============================================

const LEVELS = [
  { name: 'Débutant', minScore: 0, color: 'from-gray-400 to-gray-500', icon: '🌱' },
  { name: 'Apprenti', minScore: 100, color: 'from-green-400 to-green-600', icon: '🌿' },
  { name: 'Explorateur', minScore: 300, color: 'from-blue-400 to-blue-600', icon: '🔍' },
  { name: 'Expert', minScore: 600, color: 'from-purple-400 to-purple-600', icon: '⭐' },
  { name: 'Maître', minScore: 1000, color: 'from-yellow-400 to-orange-500', icon: '👑' },
]

const ACHIEVEMENTS = [
  { id: 'first_math', name: 'Premier Calcul', desc: 'Résoudre ton premier exercice de maths', icon: '🔢', unlocked: false },
  { id: 'first_conj', name: 'Premier Verbe', desc: 'Conjuguer ton premier verbe', icon: '📝', unlocked: false },
  { id: 'streak_5', name: 'En Feu!', desc: 'Faire une série de 5 bonnes réponses', icon: '🔥', unlocked: false },
  { id: 'streak_10', name: 'Inarrêtable', desc: 'Faire une série de 10 bonnes réponses', icon: '💪', unlocked: false },
  { id: 'score_100', name: 'Cent Points', desc: 'Atteindre 100 points', icon: '💯', unlocked: false },
  { id: 'math_master', name: 'As des Maths', desc: 'Résoudre 20 exercices de maths', icon: '🧮', unlocked: false },
  { id: 'conj_master', name: 'Roi des Verbes', desc: 'Conjuguer 20 verbes correctement', icon: '👑', unlocked: false },
]

// ============================================
// ANALYSE DES ERREURS (Tuteur Intelligent)
// ============================================

const analyzeMathError = (userAnswer, correctAnswer, operation, num1, num2) => {
  const diff = Math.abs(userAnswer - correctAnswer)

  if (diff === 10) {
    return { type: 'retenue', message: "Oups ! Tu as oublié de compter la retenue !", icon: "🔢" }
  }
  if (operation === 'subtraction') {
    if (userAnswer === Math.abs(num1 - num2) * -1 || userAnswer === num2 - num1) {
      return { type: 'inversion', message: "Attention ! On retire le petit du grand !", icon: "🔄" }
    }
  }
  if (diff <= 2) {
    return { type: 'proche', message: "Tu es tout près ! Encore un petit effort !", icon: "🎯" }
  }
  return { type: 'generique', message: "Utilise les jetons pour t'aider !", icon: "💡" }
}

const analyzeConjugaisonError = (userAnswer, correctAnswer, subject, verbStem, correctEnding) => {
  const userAnswerLower = userAnswer.toLowerCase().trim()

  if (!userAnswerLower) {
    return { type: 'vide', message: "N'oublie pas d'écrire ta réponse !", icon: "✏️" }
  }
  if (!userAnswerLower.startsWith(verbStem)) {
    return { type: 'radical', message: `Le verbe commence par "${verbStem}" !`, icon: "✂️" }
  }

  const userEnding = userAnswerLower.slice(verbStem.length)
  if (userEnding !== correctEnding) {
    return {
      type: 'accord_sujet',
      message: `Avec "${subject}", la terminaison est "-${correctEnding}" !`,
      icon: "👤"
    }
  }
  return { type: 'generique', message: `La réponse était : ${correctAnswer}`, icon: "💡" }
}

// ============================================
// COMPOSANTS DE JEU
// ============================================

// Mascotte animée
const Mascot = ({ mood = 'happy', message, animate = true }) => {
  const faces = {
    happy: '(◕‿◕)',
    excited: '(≧◡≦)',
    thinking: '(・_・)',
    sad: '(╥_╥)',
    celebrate: '\\(≧▽≦)/',
    wink: '(^‿^)'
  }

  return (
    <div className={`flex flex-col items-center ${animate ? 'animate-float' : ''}`}>
      <div className="relative">
        <div className="text-6xl md:text-7xl bg-gradient-to-br from-yellow-300 to-orange-400 rounded-full p-4 shadow-lg border-4 border-yellow-200">
          {faces[mood]}
        </div>
        <div className="absolute -top-2 -right-2 text-3xl animate-bounce">✨</div>
      </div>
      {message && (
        <div className="mt-3 bg-white rounded-2xl px-4 py-2 shadow-md relative max-w-xs">
          <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-white rotate-45"></div>
          <p className="text-gray-700 font-medium text-center text-sm">{message}</p>
        </div>
      )}
    </div>
  )
}

// Étoiles de score
const StarRating = ({ count, max = 5, size = 'md' }) => {
  const sizes = { sm: 'text-lg', md: 'text-2xl', lg: 'text-4xl' }
  return (
    <div className="flex gap-1">
      {[...Array(max)].map((_, i) => (
        <span key={i} className={`${sizes[size]} ${i < count ? 'animate-pulse' : 'opacity-30'}`}>
          {i < count ? '⭐' : '☆'}
        </span>
      ))}
    </div>
  )
}

// Barre de progression du niveau
const LevelProgress = ({ score }) => {
  const currentLevel = [...LEVELS].reverse().find(l => score >= l.minScore) || LEVELS[0]
  const nextLevel = LEVELS.find(l => l.minScore > score)
  const progress = nextLevel
    ? ((score - currentLevel.minScore) / (nextLevel.minScore - currentLevel.minScore)) * 100
    : 100

  return (
    <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-3 w-full max-w-xs">
      <div className="flex items-center justify-between mb-2">
        <span className="text-2xl">{currentLevel.icon}</span>
        <span className="text-white font-bold">{currentLevel.name}</span>
        {nextLevel && <span className="text-white/70 text-sm">{nextLevel.minScore - score} pts</span>}
      </div>
      <div className="h-3 bg-white/30 rounded-full overflow-hidden">
        <div
          className={`h-full bg-gradient-to-r ${currentLevel.color} rounded-full transition-all duration-500`}
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
    </div>
  )
}

// Popup de réussite
const SuccessPopup = ({ streak, onClose }) => {
  const messages = [
    { min: 1, text: "Super !", emoji: "🎉" },
    { min: 3, text: "Génial !", emoji: "🌟" },
    { min: 5, text: "INCROYABLE !", emoji: "🏆" },
    { min: 10, text: "LÉGENDAIRE !", emoji: "👑" },
  ]
  const msg = [...messages].reverse().find(m => streak >= m.min)

  useEffect(() => {
    const timer = setTimeout(onClose, 2000)
    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
      <div className="animate-bounce-in text-center">
        <div className="text-8xl mb-4">{msg.emoji}</div>
        <div className="bg-white rounded-3xl px-8 py-4 shadow-2xl">
          <p className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 to-orange-500">
            {msg.text}
          </p>
          <p className="text-gray-600 mt-1">Série de {streak} ! 🔥</p>
        </div>
      </div>
    </div>
  )
}

// Popup de badge débloqué
const AchievementPopup = ({ achievement, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000)
    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
      <div className="animate-bounce-in bg-gradient-to-br from-yellow-400 to-orange-500 rounded-3xl p-6 shadow-2xl text-center">
        <div className="text-6xl mb-3">{achievement.icon}</div>
        <h3 className="text-2xl font-bold text-white mb-1">Badge Débloqué !</h3>
        <p className="text-white/90 font-medium">{achievement.name}</p>
        <p className="text-white/70 text-sm mt-1">{achievement.desc}</p>
      </div>
    </div>
  )
}

// Bulle du Tuteur (style jeu)
const GameTutor = ({ error, onClose, children }) => (
  <div className="fixed inset-0 bg-black/50 flex items-end md:items-center justify-center z-50 p-4">
    <div className="bg-white rounded-t-3xl md:rounded-3xl p-6 max-w-md w-full shadow-2xl animate-slide-up">
      <div className="flex items-center gap-3 mb-4">
        <div className="text-4xl">{error.icon}</div>
        <div>
          <h3 className="font-bold text-gray-800 text-lg">Indice du Professeur</h3>
          <p className="text-gray-500 text-sm">Voici comment faire...</p>
        </div>
      </div>

      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-4 mb-4">
        <p className="text-gray-800 font-medium text-center">{error.message}</p>
      </div>

      {children}

      <button
        onClick={onClose}
        className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-3 rounded-xl font-bold mt-4 hover:from-indigo-600 hover:to-purple-700 transition-all active:scale-95"
      >
        J'ai compris ! 💪
      </button>
    </div>
  </div>
)

// Visualisation des jetons améliorée
const TokenVisual = ({ count, color = "blue", label }) => {
  const colors = {
    blue: 'bg-blue-500 border-blue-300',
    green: 'bg-green-500 border-green-300',
    red: 'bg-red-500 border-red-300',
    purple: 'bg-purple-500 border-purple-300',
    orange: 'bg-orange-500 border-orange-300',
  }

  return (
    <div className="text-center">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <div className="flex flex-wrap justify-center gap-1 max-w-[180px]">
        {Array.from({ length: Math.min(count, 15) }).map((_, i) => (
          <div
            key={i}
            className={`w-5 h-5 rounded-full ${colors[color]} border-2 shadow-md animate-pop`}
            style={{ animationDelay: `${i * 50}ms` }}
          />
        ))}
        {count > 15 && (
          <span className="text-xs text-gray-400 self-center">+{count - 15}</span>
        )}
      </div>
      <p className="text-sm font-bold text-gray-600 mt-1">{count}</p>
    </div>
  )
}

// Bouton de jeu animé
const GameButton = ({ children, onClick, variant = 'primary', size = 'md', disabled }) => {
  const variants = {
    primary: 'from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700',
    success: 'from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700',
    warning: 'from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600',
  }
  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        bg-gradient-to-r ${variants[variant]} text-white rounded-2xl font-bold
        ${sizes[size]} shadow-lg transform transition-all
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'active:scale-95 hover:scale-105'}
      `}
    >
      {children}
    </button>
  )
}

// Carte de menu améliorée
const GameCard = ({ icon, title, subtitle, color, onClick, badge }) => (
  <button
    onClick={onClick}
    className="group relative bg-white rounded-3xl p-6 shadow-xl hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300 hover:scale-105 w-full max-w-[200px]"
  >
    {badge && (
      <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-bounce">
        {badge}
      </div>
    )}
    <div className={`inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br ${color} rounded-2xl mb-3 group-hover:rotate-6 transition-transform mx-auto`}>
      <span className="text-4xl">{icon}</span>
    </div>
    <h3 className="text-xl font-bold text-gray-800">{title}</h3>
    <p className="text-gray-500 text-sm mt-1">{subtitle}</p>
  </button>
)

// Input de jeu
const GameInput = ({ value, onChange, placeholder, type = 'text', correct, incorrect }) => (
  <input
    type={type}
    value={value}
    onChange={onChange}
    placeholder={placeholder}
    className={`
      w-full text-center text-4xl font-bold py-4 rounded-2xl border-4
      transition-all duration-300 outline-none
      ${correct ? 'border-green-500 bg-green-50 animate-pulse' :
        incorrect ? 'border-red-500 bg-red-50 animate-shake' :
        'border-gray-200 focus:border-indigo-500 bg-white'}
    `}
    autoFocus
  />
)

// ============================================
// ÉCRAN D'ACCUEIL
// ============================================

const HomeScreen = ({ score, totalMath, totalConj, onStartMath, onStartConj }) => {
  const currentLevel = [...LEVELS].reverse().find(l => score >= l.minScore) || LEVELS[0]

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 flex flex-col items-center justify-center p-4 overflow-hidden">
      {/* Éléments décoratifs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute text-4xl opacity-20 animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${3 + Math.random() * 4}s`
            }}
          >
            {['⭐', '🌟', '✨', '💫', '🎮', '🏆'][Math.floor(Math.random() * 6)]}
          </div>
        ))}
      </div>

      {/* Mascotte */}
      <Mascot
        mood="happy"
        message="Salut ! Prêt à apprendre en t'amusant ?"
      />

      {/* Titre */}
      <div className="text-center mt-6 mb-8">
        <h1 className="text-4xl md:text-6xl font-black text-white drop-shadow-lg mb-2">
          LudoApprentissage
        </h1>
        <p className="text-white/80 text-lg">L'aventure commence ici !</p>
      </div>

      {/* Niveau et Score */}
      <div className="flex flex-col items-center gap-3 mb-8">
        <LevelProgress score={score} />
        <div className="bg-white/20 backdrop-blur-sm rounded-full px-6 py-2">
          <span className="text-white font-bold text-xl">⭐ {score} points</span>
        </div>
      </div>

      {/* Cartes de jeu */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <GameCard
          icon="🔢"
          title="Maths"
          subtitle={`${totalMath} exercices`}
          color="from-blue-400 to-cyan-500"
          onClick={onStartMath}
          badge={totalMath === 0 ? "NOUVEAU" : null}
        />
        <GameCard
          icon="📝"
          title="Conjugaison"
          subtitle={`${totalConj} verbes`}
          color="from-green-400 to-emerald-500"
          onClick={onStartConj}
          badge={totalConj === 0 ? "NOUVEAU" : null}
        />
      </div>

      {/* Stats rapides */}
      <div className="flex gap-6 text-white/70 text-sm">
        <div className="flex items-center gap-1">
          <span>🎯</span>
          <span>Niveau: {currentLevel.name}</span>
        </div>
        <div className="flex items-center gap-1">
          <span>🏅</span>
          <span>{currentLevel.icon}</span>
        </div>
      </div>
    </div>
  )
}

// ============================================
// EXERCICE DE MATHS GAMIFIÉ
// ============================================

const MathGame = ({ onBack, onScoreUpdate, onAchievement }) => {
  const [num1, setNum1] = useState(0)
  const [num2, setNum2] = useState(0)
  const [operation, setOperation] = useState('addition')
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [showTutor, setShowTutor] = useState(false)
  const [errorAnalysis, setErrorAnalysis] = useState(null)
  const [streak, setStreak] = useState(0)
  const [totalSolved, setTotalSolved] = useState(0)
  const [showSuccess, setShowSuccess] = useState(false)
  const [lives, setLives] = useState(3)
  const [hearts, setHearts] = useState([1, 1, 1])

  const generateQuestion = () => {
    const newOp = Math.random() > 0.3 ? 'addition' : 'subtraction'
    setOperation(newOp)

    if (newOp === 'addition') {
      setNum1(Math.floor(Math.random() * 15) + 5)
      setNum2(Math.floor(Math.random() * 15) + 5)
    } else {
      const a = Math.floor(Math.random() * 15) + 10
      const b = Math.floor(Math.random() * Math.min(a, 10)) + 1
      setNum1(a)
      setNum2(b)
    }

    setAnswer('')
    setFeedback(null)
    setErrorAnalysis(null)
  }

  useEffect(() => {
    generateQuestion()
    onAchievement('first_math', ACHIEVEMENTS.find(a => a.id === 'first_math'))
  }, [])

  const triggerConfetti = () => {
    confetti({
      particleCount: 150,
      spread: 100,
      origin: { y: 0.6 },
      colors: ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b']
    })
  }

  const getCorrectAnswer = () => operation === 'addition' ? num1 + num2 : num1 - num2

  const handleSubmit = (e) => {
    e.preventDefault()
    const correctAnswer = getCorrectAnswer()
    const userAnswer = parseInt(answer)

    if (userAnswer === correctAnswer) {
      setFeedback('correct')
      const newStreak = streak + 1
      const newTotal = totalSolved + 1
      setStreak(newStreak)
      setTotalSolved(newTotal)
      onScoreUpdate(10 + Math.floor(newStreak / 3) * 5)

      if (newStreak === 5) {
        onAchievement('streak_5', ACHIEVEMENTS.find(a => a.id === 'streak_5'))
      }
      if (newStreak === 10) {
        onAchievement('streak_10', ACHIEVEMENTS.find(a => a.id === 'streak_10'))
      }
      if (newTotal === 20) {
        onAchievement('math_master', ACHIEVEMENTS.find(a => a.id === 'math_master'))
      }

      setShowSuccess(true)
      triggerConfetti()

      setTimeout(() => {
        setShowSuccess(false)
        generateQuestion()
      }, 1500)
    } else {
      setFeedback('incorrect')
      setStreak(0)
      const newHearts = [...hearts]
      newHearts.pop()
      setHearts(newHearts)

      if (newHearts.length === 0) {
        setTimeout(() => {
          setHearts([1, 1, 1])
          generateQuestion()
        }, 2000)
      } else {
        const analysis = analyzeMathError(userAnswer, correctAnswer, operation, num1, num2)
        setErrorAnalysis(analysis)
        setShowTutor(true)
      }
    }
  }

  const operationSymbol = operation === 'addition' ? '+' : '−'

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-700 flex flex-col items-center p-4">
      {/* Header */}
      <div className="w-full max-w-md flex items-center justify-between mb-4">
        <button
          onClick={onBack}
          className="bg-white/20 hover:bg-white/30 text-white p-2 rounded-xl transition-all"
        >
          ← Retour
        </button>

        <div className="flex gap-1">
          {hearts.map((_, i) => (
            <span key={i} className="text-2xl animate-pulse">❤️</span>
          ))}
          {[...Array(3 - hearts.length)].map((_, i) => (
            <span key={`empty-${i}`} className="text-2xl opacity-30">🖤</span>
          ))}
        </div>

        <div className="bg-white/20 rounded-xl px-3 py-1">
          <span className="text-white font-bold">🔥 {streak}</span>
        </div>
      </div>

      {/* Mascotte */}
      <Mascot
        mood={feedback === 'correct' ? 'celebrate' : feedback === 'incorrect' ? 'sad' : 'happy'}
        message={feedback === 'correct' ? "Bravo !" : feedback === 'incorrect' ? "Oups !" : "Tu peux le faire !"}
      />

      {/* Zone de jeu */}
      <div className="bg-white rounded-3xl p-6 shadow-2xl w-full max-w-md mt-4">
        <div className="text-center mb-6">
          <div className="inline-block bg-gradient-to-r from-blue-100 to-purple-100 rounded-2xl px-8 py-4">
            <span className="text-5xl md:text-6xl font-black text-gray-800">
              {num1} {operationSymbol} {num2} = ?
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <GameInput
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="?"
            type="number"
            correct={feedback === 'correct'}
            incorrect={feedback === 'incorrect'}
          />

          <GameButton variant="primary" size="lg">
            Valider ✓
          </GameButton>
        </form>

        <div className="mt-4 text-center">
          <p className="text-gray-500 text-sm">Exercice #{totalSolved + 1}</p>
        </div>
      </div>

      {/* Popup succès */}
      {showSuccess && <SuccessPopup streak={streak} onClose={() => setShowSuccess(false)} />}

      {/* Tuteur */}
      {showTutor && errorAnalysis && (
        <GameTutor error={errorAnalysis} onClose={() => setShowTutor(false)}>
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex justify-center gap-6">
              <TokenVisual count={num1} color="blue" label="1er nombre" />
              <div className="flex items-center">
                <span className="text-3xl font-bold text-gray-400">{operationSymbol}</span>
              </div>
              <TokenVisual count={num2} color="green" label="2ème nombre" />
            </div>
            <div className="border-t-2 border-dashed my-4" />
            <TokenVisual count={getCorrectAnswer()} color="purple" label="Résultat" />
          </div>
        </GameTutor>
      )}
    </div>
  )
}

// ============================================
// EXERCICE DE CONJUGAISON GAMIFIÉ
// ============================================

const ConjugaisonGame = ({ onBack, onScoreUpdate, onAchievement }) => {
  const verbs = [
    'parler', 'manger', 'jouer', 'danser', 'chanter',
    'travailler', 'regarder', 'écouter', 'aimer', 'habiter',
    'marcher', 'dessiner', 'fermer', 'oublier', 'préparer'
  ]

  const subjects = ['Je', 'Tu', 'Il/Elle', 'Nous', 'Vous', 'Ils/Elles']
  const conjugations = {
    'Je': 'e', 'Tu': 'es', 'Il/Elle': 'e',
    'Nous': 'ons', 'Vous': 'ez', 'Ils/Elles': 'ent'
  }

  const [currentVerb, setCurrentVerb] = useState('')
  const [currentSubject, setCurrentSubject] = useState('')
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [showTutor, setShowTutor] = useState(false)
  const [errorAnalysis, setErrorAnalysis] = useState(null)
  const [streak, setStreak] = useState(0)
  const [totalSolved, setTotalSolved] = useState(0)
  const [showSuccess, setShowSuccess] = useState(false)
  const [hearts, setHearts] = useState([1, 1, 1])

  const generateQuestion = () => {
    setCurrentVerb(verbs[Math.floor(Math.random() * verbs.length)])
    setCurrentSubject(subjects[Math.floor(Math.random() * subjects.length)])
    setAnswer('')
    setFeedback(null)
    setErrorAnalysis(null)
  }

  useEffect(() => {
    generateQuestion()
    onAchievement('first_conj', ACHIEVEMENTS.find(a => a.id === 'first_conj'))
  }, [])

  const triggerConfetti = () => {
    confetti({
      particleCount: 150,
      spread: 100,
      origin: { y: 0.6 },
      colors: ['#22c55e', '#10b981', '#14b8a6', '#f59e0b']
    })
  }

  const getCorrectAnswer = () => {
    const stem = currentVerb.slice(0, -2)
    return stem + conjugations[currentSubject]
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const correctAnswer = getCorrectAnswer()
    const verbStem = currentVerb.slice(0, -2)

    if (answer.toLowerCase().trim() === correctAnswer.toLowerCase()) {
      setFeedback('correct')
      const newStreak = streak + 1
      const newTotal = totalSolved + 1
      setStreak(newStreak)
      setTotalSolved(newTotal)
      onScoreUpdate(15 + Math.floor(newStreak / 3) * 5)

      if (newStreak === 5) {
        onAchievement('streak_5', ACHIEVEMENTS.find(a => a.id === 'streak_5'))
      }
      if (newStreak === 10) {
        onAchievement('streak_10', ACHIEVEMENTS.find(a => a.id === 'streak_10'))
      }
      if (newTotal === 20) {
        onAchievement('conj_master', ACHIEVEMENTS.find(a => a.id === 'conj_master'))
      }

      setShowSuccess(true)
      triggerConfetti()

      setTimeout(() => {
        setShowSuccess(false)
        generateQuestion()
      }, 1500)
    } else {
      setFeedback('incorrect')
      setStreak(0)
      const newHearts = [...hearts]
      newHearts.pop()
      setHearts(newHearts)

      if (newHearts.length === 0) {
        setTimeout(() => {
          setHearts([1, 1, 1])
          generateQuestion()
        }, 2000)
      } else {
        const analysis = analyzeConjugaisonError(
          answer, correctAnswer, currentSubject, verbStem, conjugations[currentSubject]
        )
        setErrorAnalysis(analysis)
        setShowTutor(true)
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-500 via-emerald-600 to-teal-700 flex flex-col items-center p-4">
      {/* Header */}
      <div className="w-full max-w-md flex items-center justify-between mb-4">
        <button
          onClick={onBack}
          className="bg-white/20 hover:bg-white/30 text-white p-2 rounded-xl transition-all"
        >
          ← Retour
        </button>

        <div className="flex gap-1">
          {hearts.map((_, i) => (
            <span key={i} className="text-2xl animate-pulse">❤️</span>
          ))}
          {[...Array(3 - hearts.length)].map((_, i) => (
            <span key={`empty-${i}`} className="text-2xl opacity-30">🖤</span>
          ))}
        </div>

        <div className="bg-white/20 rounded-xl px-3 py-1">
          <span className="text-white font-bold">🔥 {streak}</span>
        </div>
      </div>

      {/* Mascotte */}
      <Mascot
        mood={feedback === 'correct' ? 'celebrate' : feedback === 'incorrect' ? 'sad' : 'wink'}
        message={feedback === 'correct' ? "Fantastique !" : feedback === 'incorrect' ? "Réessaie !" : "Tu connais ça !"}
      />

      {/* Zone de jeu */}
      <div className="bg-white rounded-3xl p-6 shadow-2xl w-full max-w-md mt-4">
        <div className="text-center mb-6">
          <div className="inline-block bg-gradient-to-r from-green-100 to-emerald-100 rounded-2xl px-6 py-3 mb-4">
            <p className="text-gray-600 text-sm">Conjugue au présent :</p>
            <p className="text-3xl font-black text-green-700">{currentVerb.toUpperCase()}</p>
          </div>

          <div className="text-3xl font-bold text-gray-800">
            {currentSubject} ___
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <GameInput
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="verbe conjugué"
            correct={feedback === 'correct'}
            incorrect={feedback === 'incorrect'}
          />

          <GameButton variant="success" size="lg">
            Valider ✓
          </GameButton>
        </form>

        <div className="mt-4 text-center">
          <p className="text-gray-500 text-sm">Exercice #{totalSolved + 1}</p>
        </div>
      </div>

      {/* Popup succès */}
      {showSuccess && <SuccessPopup streak={streak} onClose={() => setShowSuccess(false)} />}

      {/* Tuteur */}
      {showTutor && errorAnalysis && (
        <GameTutor error={errorAnalysis} onClose={() => setShowTutor(false)}>
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-center text-gray-600 mb-3">La bonne réponse :</p>
            <p className="text-center text-2xl font-bold text-green-700 mb-4">
              {currentSubject} {getCorrectAnswer()}
            </p>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {Object.entries(conjugations).map(([subj, ending]) => (
                <div
                  key={subj}
                  className={`p-2 rounded-lg text-center ${
                    subj === currentSubject
                      ? 'bg-green-200 border-2 border-green-500 font-bold'
                      : 'bg-white'
                  }`}
                >
                  <span className="text-gray-700">{subj}</span>
                  <span className="text-green-600 font-bold"> -{ending}</span>
                </div>
              ))}
            </div>
          </div>
        </GameTutor>
      )}
    </div>
  )
}

// ============================================
// APPLICATION PRINCIPALE
// ============================================

function App() {
  const [currentView, setCurrentView] = useState('menu')
  const [totalScore, setTotalScore] = useState(0)
  const [totalMath, setTotalMath] = useState(0)
  const [totalConj, setTotalConj] = useState(0)
  const [achievements, setAchievements] = useState([])
  const [currentAchievement, setCurrentAchievement] = useState(null)

  const handleScoreUpdate = (points) => {
    const newScore = totalScore + points
    setTotalScore(newScore)

    if (newScore >= 100 && !achievements.includes('score_100')) {
      handleAchievement('score_100', ACHIEVEMENTS.find(a => a.id === 'score_100'))
    }
  }

  const handleAchievement = (id, achievement) => {
    if (!achievements.includes(id)) {
      setAchievements(prev => [...prev, id])
      setCurrentAchievement(achievement)
    }
  }

  return (
    <div className="font-sans">
      {currentView === 'menu' && (
        <HomeScreen
          score={totalScore}
          totalMath={totalMath}
          totalConj={totalConj}
          onStartMath={() => setCurrentView('math')}
          onStartConj={() => setCurrentView('conjugaison')}
        />
      )}

      {currentView === 'math' && (
        <MathGame
          onBack={() => setCurrentView('menu')}
          onScoreUpdate={(pts) => {
            handleScoreUpdate(pts)
            setTotalMath(prev => prev + 1)
          }}
          onAchievement={handleAchievement}
        />
      )}

      {currentView === 'conjugaison' && (
        <ConjugaisonGame
          onBack={() => setCurrentView('menu')}
          onScoreUpdate={(pts) => {
            handleScoreUpdate(pts)
            setTotalConj(prev => prev + 1)
          }}
          onAchievement={handleAchievement}
        />
      )}

      {/* Popup achievement */}
      {currentAchievement && (
        <AchievementPopup
          achievement={currentAchievement}
          onClose={() => setCurrentAchievement(null)}
        />
      )}
    </div>
  )
}

export default App
