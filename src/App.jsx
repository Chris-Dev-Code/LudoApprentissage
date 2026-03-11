import { useState, useEffect } from 'react'
import confetti from 'canvas-confetti'
import './index.css'

// ============================================
// TUTEUR INTELLIGENT - Analyse des erreurs
// ============================================

// Analyse les erreurs de mathématiques
const analyzeMathError = (userAnswer, correctAnswer, operation, num1, num2) => {
  const diff = Math.abs(userAnswer - correctAnswer)

  // Erreur de retenue (différence de 10)
  if (diff === 10) {
    return {
      type: 'retenue',
      message: "Oups ! Tu as oublié de compter la retenue dans la colonne des dizaines.",
      icon: "🔢"
    }
  }

  // Erreur d'inversion (pour soustraction)
  if (operation === 'subtraction') {
    const inverted = num1 - num2
    if (userAnswer === Math.abs(inverted) || userAnswer === num2 - num1) {
      return {
        type: 'inversion',
        message: "Attention, dans une soustraction, on retire le petit nombre du grand !",
        icon: "🔄"
      }
    }
  }

  // Erreur de signe
  if (userAnswer === -correctAnswer) {
    return {
      type: 'signe',
      message: "Attention au signe ! Le résultat est positif.",
      icon: "➖"
    }
  }

  // Erreur de calcul simple
  if (diff <= 2) {
    return {
      type: 'proche',
      message: "Tu es tout près ! Vérifie ton calcul une dernière fois.",
      icon: "🎯"
    }
  }

  // Erreur générique
  return {
    type: 'generique',
    message: "Regarde bien les jetons pour t'aider à compter.",
    icon: "💡"
  }
}

// Analyse les erreurs de conjugaison
const analyzeConjugaisonError = (userAnswer, correctAnswer, subject, verbStem, correctEnding) => {
  const userAnswerLower = userAnswer.toLowerCase().trim()
  const correctAnswerLower = correctAnswer.toLowerCase()

  // Réponse complètement vide
  if (!userAnswerLower) {
    return {
      type: 'vide',
      message: "N'oublie pas d'écrire ta réponse !",
      icon: "✏️"
    }
  }

  // Erreur d'accord sujet
  const endings = {
    'Je': { ending: 'e', person: '1ère personne du singulier' },
    'Tu': { ending: 'es', person: '2ème personne du singulier' },
    'Il/Elle': { ending: 'e', person: '3ème personne du singulier' },
    'Nous': { ending: 'ons', person: '1ère personne du pluriel' },
    'Vous': { ending: 'ez', person: '2ème personne du pluriel' },
    'Ils/Elles': { ending: 'ent', person: '3ème personne du pluriel' }
  }

  const subjectInfo = endings[subject]

  // Vérifie si le radical est correct
  if (!userAnswerLower.startsWith(verbStem)) {
    return {
      type: 'radical',
      message: `Attention ! Le verbe commence par "${verbStem}". On ne change pas le début du verbe !`,
      icon: "✂️"
    }
  }

  // Vérifie si la terminaison est incorrecte
  const userEnding = userAnswerLower.slice(verbStem.length)

  if (userEnding !== correctEnding) {
    // Trouve quelle terminaison a été utilisée par erreur
    let usedPerson = null
    for (const [subj, info] of Object.entries(endings)) {
      if (userEnding === info.ending) {
        usedPerson = { subject: subj, ...info }
        break
      }
    }

    if (usedPerson) {
      return {
        type: 'accord_sujet',
        message: `Le sujet est "${subject}", la terminaison doit donc être "-${correctEnding}". Tu as utilisé la terminaison de "${usedPerson.subject}" !`,
        icon: "👤"
      }
    }

    return {
      type: 'terminaison',
      message: `Le sujet est "${subject}", la terminaison doit donc être "-${correctEnding}".`,
      icon: "📝"
    }
  }

  // Erreur générique
  return {
    type: 'generique',
    message: `La bonne réponse était : ${correctAnswer}`,
    icon: "💡"
  }
}

// ============================================
// COMPOSANTS D'INTERFACE
// ============================================

// Icons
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

// Token visual component
const Tokens = ({ count, color = "bg-blue-500" }) => (
  <div className="flex flex-wrap gap-1 justify-center my-2 max-w-[200px]">
    {Array.from({ length: Math.min(count, 20) }, (_, i) => (
      <div key={i} className={`w-5 h-5 rounded-full ${color} shadow-md transform hover:scale-110 transition-transform`} />
    ))}
    {count > 20 && <span className="text-sm text-gray-500">+{count - 20} de plus</span>}
  </div>
)

// Composant Bulle du Tuteur Intelligent
const TutorBubble = ({ error, onClose, detailedHelp }) => {
  const getBgColor = (type) => {
    switch (type) {
      case 'retenue': return 'from-orange-100 to-red-100'
      case 'inversion': return 'from-purple-100 to-pink-100'
      case 'accord_sujet': return 'from-blue-100 to-cyan-100'
      case 'radical': return 'from-yellow-100 to-orange-100'
      case 'terminaison': return 'from-green-100 to-teal-100'
      default: return 'from-gray-100 to-slate-100'
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl animate-bounce-in">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-2xl">
            🤖
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-800">Tuteur Intelligent</h3>
            <p className="text-sm text-gray-500">Voici ce que j'ai remarqué...</p>
          </div>
        </div>

        <div className={`bg-gradient-to-r ${getBgColor(error.type)} rounded-2xl p-4 mb-4`}>
          <div className="flex items-start gap-3">
            <span className="text-3xl">{error.icon}</span>
            <p className="text-gray-800 font-medium text-lg leading-relaxed">
              {error.message}
            </p>
          </div>
        </div>

        {detailedHelp}

        <button
          onClick={onClose}
          className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-3 rounded-xl font-bold hover:from-indigo-600 hover:to-purple-700 transition-all"
        >
          J'ai compris, je réessaie ! 💪
        </button>
      </div>
    </div>
  )
}

// Math Help Bubble avec visualisation des retenues
const MathHelpBubble = ({ num1, num2, operation, error, onClose }) => {
  const result = operation === 'addition' ? num1 + num2 : num1 - num2
  const hasCarry = operation === 'addition' && (num1 % 10) + (num2 % 10) >= 10

  return (
    <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-4">
      {/* Visualisation colonne par colonne */}
      <div className="mb-4">
        <p className="text-center text-gray-600 mb-3 font-semibold">
          Décomposons le calcul :
        </p>

        <div className="flex justify-center items-center gap-4">
          {/* Dizaines */}
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">Dizaines</p>
            <Tokens count={Math.floor(num1 / 10) + Math.floor(num2 / 10)} color="bg-blue-400" />
          </div>

          <span className="text-2xl">+</span>

          {/* Unités */}
          <div className="text-center">
            <p className="text-xs text-gray-500 mb-1">Unités</p>
            <Tokens count={(num1 % 10) + (num2 % 10)} color="bg-green-400" />
          </div>
        </div>

        {/* Indication de retenue */}
        {hasCarry && (
          <div className="mt-4 bg-yellow-100 border-2 border-yellow-400 rounded-xl p-3">
            <p className="text-center text-yellow-800 font-bold">
              ⚠️ Attention à la retenue !
            </p>
            <p className="text-center text-yellow-700 text-sm mt-1">
              {num1 % 10} + {num2 % 10} = {(num1 % 10) + (num2 % 10)}
              <br />
              Cela fait <strong>1 dizaine</strong> de plus !
            </p>
          </div>
        )}
      </div>

      <div className="border-t-2 border-dashed border-purple-300 my-4" />

      <div className="text-center">
        <p className="text-gray-600 mb-2">Résultat final :</p>
        <div className="bg-white rounded-xl p-4 shadow-inner">
          <p className="text-3xl font-bold text-purple-600">
            {num1} + {num2} = <span className="text-green-600">{result}</span>
          </p>
        </div>
        <Tokens count={result} color="bg-purple-500" />
      </div>
    </div>
  )
}

// ============================================
// MENU PRINCIPAL
// ============================================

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
          <div className="relative inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl mb-4 group-hover:rotate-12 transition-transform">
            <MathIcon />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Mathématiques</h2>
          <p className="text-gray-500 mt-2">Additions & Soustractions</p>
        </div>
      </button>

      <button
        onClick={onSelectConjugaison}
        className="group bg-white rounded-3xl p-8 shadow-2xl hover:shadow-3xl transform hover:-translate-y-2 transition-all duration-300 hover:scale-105"
      >
        <div className="text-center">
          <div className="relative inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl mb-4 group-hover:rotate-12 transition-transform">
            <ConjugaisonIcon />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Conjugaison</h2>
          <p className="text-gray-500 mt-2">Verbes en -ER</p>
        </div>
      </button>
    </div>
  </div>
)

// ============================================
// EXERCICE DE MATHÉMATIQUES
// ============================================

const MathExercise = ({ onBack, onScoreUpdate }) => {
  const [num1, setNum1] = useState(0)
  const [num2, setNum2] = useState(0)
  const [operation, setOperation] = useState('addition')
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [showHelp, setShowHelp] = useState(false)
  const [errorAnalysis, setErrorAnalysis] = useState(null)
  const [streak, setStreak] = useState(0)
  const [questionsAnswered, setQuestionsAnswered] = useState(0)

  const generateNumbers = () => {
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
    generateNumbers()
  }, [])

  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    })
  }

  const getCorrectAnswer = () => {
    return operation === 'addition' ? num1 + num2 : num1 - num2
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const correctAnswer = getCorrectAnswer()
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
      // Analyse intelligente de l'erreur
      const analysis = analyzeMathError(userAnswer, correctAnswer, operation, num1, num2)
      setErrorAnalysis(analysis)
      setFeedback('incorrect')
      setStreak(0)
      setShowHelp(true)
    }
  }

  const operationSymbol = operation === 'addition' ? '+' : '−'

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700 flex flex-col items-center justify-center p-4">
      <button
        onClick={onBack}
        className="absolute top-4 left-4 bg-white/20 hover:bg-white/30 text-white p-3 rounded-full transition-all"
      >
        <HomeIcon />
      </button>

      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-white mb-2">
          🔢 {operation === 'addition' ? 'Additions' : 'Soustractions'}
        </h2>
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
            {num1} {operationSymbol} {num2} = ?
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

        {streak > 0 && streak % 5 === 0 && feedback === 'correct' && (
          <div className="mt-4 text-center text-purple-600 font-bold text-lg animate-pulse">
            🌟 Super série de {streak} ! Tu gères !
          </div>
        )}
      </div>

      {/* Bulle du Tuteur Intelligent */}
      {showHelp && errorAnalysis && (
        <TutorBubble
          error={errorAnalysis}
          onClose={() => setShowHelp(false)}
          detailedHelp={
            <MathHelpBubble
              num1={num1}
              num2={num2}
              operation={operation}
              error={errorAnalysis}
            />
          }
        />
      )}
    </div>
  )
}

// ============================================
// EXERCICE DE CONJUGAISON
// ============================================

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
    { infinitive: 'marcher', meaning: 'marcher' },
    { infinitive: 'dessiner', meaning: 'dessiner' },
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

  const subjectDescriptions = {
    'Je': '1ère personne du singulier (je)',
    'Tu': '2ème personne du singulier (tu)',
    'Il/Elle': '3ème personne du singulier (il/elle)',
    'Nous': '1ère personne du pluriel (nous) → -ons',
    'Vous': '2ème personne du pluriel (vous) → -ez',
    'Ils/Elles': '3ème personne du pluriel (ils/elles) → -ent'
  }

  const [currentVerb, setCurrentVerb] = useState(null)
  const [currentSubject, setCurrentSubject] = useState('')
  const [userAnswer, setUserAnswer] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [streak, setStreak] = useState(0)
  const [questionsAnswered, setQuestionsAnswered] = useState(0)
  const [showTutor, setShowTutor] = useState(false)
  const [errorAnalysis, setErrorAnalysis] = useState(null)

  const generateQuestion = () => {
    const verb = verbs[Math.floor(Math.random() * verbs.length)]
    const subject = subjects[Math.floor(Math.random() * subjects.length)]
    setCurrentVerb(verb)
    setCurrentSubject(subject)
    setUserAnswer('')
    setFeedback(null)
    setShowTutor(false)
    setErrorAnalysis(null)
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
    const verbStem = currentVerb.infinitive.slice(0, -2)
    const correctEnding = conjugations[currentSubject]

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
      // Analyse intelligente de l'erreur
      const analysis = analyzeConjugaisonError(
        userAnswer,
        correctAnswer,
        currentSubject,
        verbStem,
        correctEnding
      )
      setErrorAnalysis(analysis)
      setFeedback('incorrect')
      setStreak(0)
      setShowTutor(true)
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

          {streak > 0 && streak % 5 === 0 && feedback === 'correct' && (
            <div className="mt-4 text-center text-emerald-600 font-bold text-lg animate-pulse">
              🌟 Incroyable série de {streak} ! Continue !
            </div>
          )}
        </div>
      )}

      {/* Bulle du Tuteur Intelligent */}
      {showTutor && errorAnalysis && currentVerb && (
        <TutorBubble
          error={errorAnalysis}
          onClose={() => setShowTutor(false)}
          detailedHelp={
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4">
              <div className="text-center mb-4">
                <p className="text-gray-600 font-semibold mb-2">La bonne réponse :</p>
                <p className="text-2xl font-bold text-green-700">
                  {currentSubject} {getCorrectAnswer()}
                </p>
              </div>

              <div className="bg-white rounded-xl p-4 shadow-inner">
                <p className="text-center text-gray-600 font-semibold mb-3">
                  📚 Rappel des terminaisons :
                </p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {Object.entries(conjugations).map(([subj, ending]) => (
                    <div
                      key={subj}
                      className={`p-2 rounded-lg ${
                        subj === currentSubject
                          ? 'bg-green-200 border-2 border-green-500 font-bold'
                          : 'bg-gray-100'
                      }`}
                    >
                      <span className="text-gray-700">{subj}</span>
                      <span className="text-green-600 font-bold"> -{ending}</span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-center text-gray-500 text-sm mt-3">
                {subjectDescriptions[currentSubject]}
              </p>
            </div>
          }
        />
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
