import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import './App.css'

const EyeIcon = ({ hidden }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
    <circle cx="12" cy="12" r="2.8" />
    {hidden && <path d="m4 4 16 16" />}
  </svg>
)

const MenuIcon = ({ open }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    {open ? (
      <>
        <path d="m6 6 12 12" />
        <path d="m18 6-12 12" />
      </>
    ) : (
      <>
        <path d="M5 7h14" />
        <path d="M5 12h14" />
        <path d="M5 17h14" />
      </>
    )}
  </svg>
)

const CardIcon = ({ type }) => {
  if (type === 'book') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3.5 5.5c3-.8 5.7-.2 8.5 1.7v12c-2.8-1.9-5.5-2.5-8.5-1.7Z" />
        <path d="M20.5 5.5c-3-.8-5.7-.2-8.5 1.7v12c2.8-1.9 5.5-2.5 8.5-1.7Z" />
      </svg>
    )
  }

  if (type === 'clipboard') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 5H6.5A1.5 1.5 0 0 0 5 6.5v13A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-13A1.5 1.5 0 0 0 17.5 5H15" />
        <rect x="9" y="3" width="6" height="4" rx="1" />
        <path d="m8.5 12 1.5 1.5 2.5-3M14 12h2.5M8.5 17h8" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 3.5h11.5L20 8v11.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5Z" />
      <path d="M15.5 3.5V8H20M7.5 12h9M7.5 16h8" />
    </svg>
  )
}

const dashboardItems = [
  {
    title: 'Practice Quiz',
    description: 'Practice PSC questions and improve your knowledge.',
    cta: 'Start Practice',
    icon: 'book',
    questionType: 'practice',
  },
  {
    title: 'Previous Year Questions',
    description: 'Practice questions from previous Kerala PSC examinations.',
    cta: 'Practice PYQs',
    icon: 'document',
    questionType: 'pyq',
  },
  {
    title: 'Mock Test',
    description: 'Test your preparation with an exam-style quiz.',
    cta: 'Start Mock Test',
    icon: 'clipboard',
    questionType: 'mock',
  },
]

function getResultEncouragement(accuracy) {
  if (accuracy >= 90) return 'Excellent work! Keep it up.'
  if (accuracy >= 50) return 'Great progress! Keep building your knowledge.'
  if (accuracy >= 20) return 'Good start! Keep practising and you will improve.'
  return 'Do not give up—every attempt helps you improve.'
}

function App() {
  const [mode, setMode] = useState('login')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [message, setMessage] = useState(null)
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState(null)
  const [screen, setScreen] = useState('dashboard')
  const [quizQuestions, setQuizQuestions] = useState([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedOptionId, setSelectedOptionId] = useState('')
  const [answerFeedback, setAnswerFeedback] = useState(null)
  const [answerChecking, setAnswerChecking] = useState(false)
  const [quizAnswers, setQuizAnswers] = useState([])
  const [quizScore, setQuizScore] = useState(null)
  const [quizLoading, setQuizLoading] = useState(false)
  const [quizError, setQuizError] = useState('')
  const [dashboardNotice, setDashboardNotice] = useState('')
  const [resultSaving, setResultSaving] = useState(false)
  const [resultSaveError, setResultSaveError] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user ?? null))

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null)

      if (event === 'PASSWORD_RECOVERY') {
        setMode('set-new-password')
        setPassword('')
        setConfirmPassword('')
        setMessage(null)
      }
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  function changeMode(nextMode) {
    setMode(nextMode)
    setPassword('')
    setConfirmPassword('')
    setMessage(null)
  }

  async function handleForgotPassword(event) {
    event.preventDefault()
    setMessage(null)
    setLoading(true)

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    })

    if (error) {
      setMessage({ type: 'error', text: error.message })
    } else {
      setMode('reset-sent')
    }

    setLoading(false)
  }

  async function handleUpdatePassword(event) {
    event.preventDefault()
    setMessage(null)

    if (password !== confirmPassword) {
      return
    }

    setLoading(true)

    const { error } = await supabase.auth.updateUser({ password })

    if (error) {
      setMessage({ type: 'error', text: error.message })
    } else {
      await supabase.auth.signOut()
      setUser(null)
      setPassword('')
      setConfirmPassword('')
      setMode('password-updated')
    }

    setLoading(false)
  }

  async function handleRecoveryBackToLogin() {
    await supabase.auth.signOut()
    setUser(null)
    changeMode('login')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage(null)

    if (mode === 'signup' && password !== confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match.' })
      return
    }

    setLoading(true)

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      setMessage(
        error
          ? {
              type: 'error',
              text:
                error.message === 'Invalid login credentials'
                  ? 'Incorrect email or password. Please try again.'
                  : error.message,
            }
          : { type: 'success', text: 'Login successful.' },
      )
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: window.location.origin,
        },
      })

      setMessage(
        error
          ? { type: 'error', text: error.message }
          : {
              type: 'success',
              text: 'Account created. Check your email to confirm your account.',
            },
      )
    }

    setLoading(false)
  }

  async function handleSignOut() {
    setMobileMenuOpen(false)
    await supabase.auth.signOut()
    setMessage(null)
    setScreen('dashboard')
  }

  async function handleStartQuiz(questionType) {
    setQuizLoading(true)
    setQuizError('')
    setDashboardNotice('')
    setScreen('quiz')

    const { data: questionRows, error: questionError } = await supabase
      .from('questions')
      .select('id, question_text, created_at')
      .eq('question_type', questionType)
      .order('created_at', { ascending: true })

    if (questionError || !questionRows?.length) {
      setQuizError(questionError?.message || 'No quiz questions are available yet.')
      setQuizLoading(false)
      return
    }

    const shuffledQuestions = [...questionRows]

    for (let index = shuffledQuestions.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1))
      ;[shuffledQuestions[index], shuffledQuestions[randomIndex]] = [
        shuffledQuestions[randomIndex],
        shuffledQuestions[index],
      ]
    }

    const selectedQuestions = shuffledQuestions.slice(0, 10)

    const { data: optionRows, error: optionError } = await supabase
      .from('options')
      .select('id, question_id, option_text, display_order')
      .in('question_id', selectedQuestions.map((question) => question.id))
      .order('display_order', { ascending: true })

    if (optionError) {
      setQuizError(optionError.message)
      setQuizLoading(false)
      return
    }

    setQuizQuestions(
      selectedQuestions.map((question) => ({
        ...question,
        options: optionRows.filter((option) => option.question_id === question.id),
      })),
    )
    setCurrentQuestionIndex(0)
    setSelectedOptionId('')
    setAnswerFeedback(null)
    setAnswerChecking(false)
    setQuizAnswers([])
    setQuizScore(null)
    setResultSaveError('')
    setQuizLoading(false)
  }

  async function saveQuizAttempt(answers) {
    setResultSaving(true)
    setResultSaveError('')

    const { data, error } = await supabase.rpc('submit_quiz_attempt', {
      p_answers: answers.map((answer) => ({
        question_id: answer.questionId,
        selected_option_id: answer.optionId,
      })),
    })

    if (error) {
      setResultSaveError(`Your result could not be saved: ${error.message}`)
      setResultSaving(false)
      return
    }

    const result = Array.isArray(data) ? data[0] : data
    if (!result || typeof result.score !== 'number') {
      setResultSaveError('Your result was saved, but the score was not returned.')
      setResultSaving(false)
      return
    }

    setQuizScore(result.score)
    setResultSaving(false)
  }

  async function handleSelectOption(optionId) {
    if (answerFeedback || answerChecking) return

    const currentQuestion = quizQuestions[currentQuestionIndex]
    setSelectedOptionId(optionId)
    setAnswerChecking(true)

    const { data, error } = await supabase.rpc('check_practice_answer', {
      p_question_id: currentQuestion.id,
      p_selected_option_id: optionId,
    })

    if (error) {
      setQuizError(`Unable to check the answer: ${error.message}`)
      setAnswerChecking(false)
      return
    }

    const feedback = Array.isArray(data) ? data[0] : data
    if (!feedback?.correct_option_id) {
      setQuizError('Unable to check this answer. Please try again.')
      setAnswerChecking(false)
      return
    }

    setAnswerFeedback(feedback)
    setAnswerChecking(false)
  }

  async function handleNextQuestion() {
    if (!answerFeedback || answerChecking) return

    const currentQuestion = quizQuestions[currentQuestionIndex]
    const selectedOption = currentQuestion.options.find(
      (option) => option.id === selectedOptionId,
    )
    const updatedAnswers = [
      ...quizAnswers,
      {
        questionId: currentQuestion.id,
        optionId: selectedOption.id,
      },
    ]

    setQuizAnswers(updatedAnswers)

    if (currentQuestionIndex === quizQuestions.length - 1) {
      setScreen('result')
      await saveQuizAttempt(updatedAnswers)
      return
    }

    setCurrentQuestionIndex((index) => index + 1)
    setSelectedOptionId('')
    setAnswerFeedback(null)
  }

  if (user && mode !== 'set-new-password') {
    const displayName = user.user_metadata?.full_name?.trim()
    const appHeader = (
      <header className="site-header">
        <button
          className="header-brand"
          type="button"
          onClick={() => {
            setScreen('dashboard')
            setMobileMenuOpen(false)
          }}
        >
          PSC Quest
        </button>
        <button
          className="mobile-menu-button"
          type="button"
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          <MenuIcon open={mobileMenuOpen} />
        </button>
        <nav className={`site-nav ${mobileMenuOpen ? 'mobile-open' : ''}`} aria-label="Main navigation">
          <button
            className={screen === 'dashboard' ? 'active' : ''}
            type="button"
            onClick={() => {
              setScreen('dashboard')
              setMobileMenuOpen(false)
            }}
          >
            Dashboard
          </button>
          <button type="button" onClick={handleSignOut}>Logout</button>
        </nav>
      </header>
    )

    if (screen === 'quiz') {
      const currentQuestion = quizQuestions[currentQuestionIndex]
      const progress = quizQuestions.length
        ? ((currentQuestionIndex + 1) / quizQuestions.length) * 100
        : 0

      return (
        <div className="dashboard-page">
          {appHeader}
          <main className="quiz-main">
            {quizLoading && <p className="quiz-status">Loading questions…</p>}

            {quizError && (
              <section className="quiz-feedback-card">
                <h1>Unable to start quiz</h1>
                <p>{quizError}</p>
                <button type="button" onClick={() => setScreen('dashboard')}>
                  Back to Dashboard
                </button>
              </section>
            )}

            {!quizLoading && !quizError && currentQuestion && (
              <>
                <div className="quiz-progress-row">
                  <span>Question {currentQuestionIndex + 1} of {quizQuestions.length}</span>
                  <div className="quiz-progress-track" aria-hidden="true">
                    <div style={{ width: `${progress}%` }} />
                  </div>
                </div>

                <section className="question-card">
                  <h1>{currentQuestion.question_text}</h1>
                  <div className="answer-list">
                    {currentQuestion.options.map((option, optionIndex) => {
                      const isSelected = selectedOptionId === option.id
                      const isCorrect = answerFeedback?.correct_option_id === option.id
                      const isWrong = Boolean(answerFeedback) && isSelected && !isCorrect
                      const stateClass = isCorrect
                        ? 'correct'
                        : isWrong
                          ? 'wrong'
                          : isSelected
                            ? 'selected'
                            : ''

                      return (
                        <label
                          className={`answer-option ${stateClass} ${answerFeedback ? 'locked' : ''}`}
                          key={option.id}
                        >
                          <input
                            type="radio"
                            name="quiz-answer"
                            value={option.id}
                            checked={isSelected}
                            disabled={Boolean(answerFeedback) || answerChecking}
                            onChange={() => handleSelectOption(option.id)}
                          />
                          <span className="answer-letter">
                            {String.fromCharCode(65 + optionIndex)}
                          </span>
                          <span>{option.option_text}</span>
                        </label>
                      )
                    })}
                  </div>
                </section>

                <button
                  className="quiz-next-button"
                  type="button"
                  disabled={!answerFeedback || answerChecking}
                  onClick={handleNextQuestion}
                >
                  {currentQuestionIndex === quizQuestions.length - 1
                    ? 'Finish Quiz'
                    : 'Next Question'}
                </button>
              </>
            )}
          </main>
        </div>
      )
    }

    if (screen === 'result') {
      const hasScore = typeof quizScore === 'number'
      const accuracy = hasScore && quizQuestions.length
        ? Math.round((quizScore / quizQuestions.length) * 100)
        : 0

      return (
        <div className="dashboard-page">
          {appHeader}
          <main className="result-main">
            <section className="result-score-card">
              <div className="result-check" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="m7 12.5 3.2 3.2L17.5 8" />
                </svg>
              </div>
              <h1>Quiz Completed!</h1>
              <p className="result-score">
                {hasScore ? quizScore : '—'} / {quizQuestions.length}
              </p>
              <p className="result-encouragement">
                {hasScore
                  ? getResultEncouragement(accuracy)
                  : 'Calculating your result…'}
              </p>
              <button type="button" onClick={() => setScreen('dashboard')}>
                Back to Dashboard
              </button>
              {resultSaving && <p className="result-save-status">Saving your result…</p>}
              {resultSaveError && <p className="result-save-error">{resultSaveError}</p>}
            </section>

            <section className="result-summary-card">
              <h2>Performance Summary</h2>
              <dl>
                <div>
                  <dt>Score</dt>
                  <dd>{hasScore ? quizScore : '—'}/{quizQuestions.length}</dd>
                </div>
                <div>
                  <dt>Correct Answers</dt>
                  <dd>{hasScore ? quizScore : '—'}</dd>
                </div>
                <div>
                  <dt>Questions Attempted</dt>
                  <dd>{quizAnswers.length}</dd>
                </div>
                <div>
                  <dt>Accuracy</dt>
                  <dd>{hasScore ? `${accuracy}%` : '—'}</dd>
                </div>
              </dl>
            </section>
          </main>
        </div>
      )
    }

    return (
      <div className="dashboard-page">
        {appHeader}

        <main className="dashboard-main" id="dashboard">
          <section className="dashboard-intro">
            <h1>Welcome back{displayName ? `, ${displayName}` : ''}!</h1>
            <p>Ready to continue your PSC practice?</p>
          </section>

          {dashboardNotice && <p className="dashboard-notice">{dashboardNotice}</p>}

          <section className="dashboard-grid" aria-label="Quiz programs">
            {dashboardItems.map((item) => (
              <article className="dashboard-card" key={item.title}>
                <div className="dashboard-card-icon">
                  <CardIcon type={item.icon} />
                </div>
                <h2>{item.title}</h2>
                <p>{item.description}</p>
                <button
                  type="button"
                  onClick={
                    item.questionType
                      ? () => handleStartQuiz(item.questionType)
                      : () => setDashboardNotice(`${item.title} is coming next.`)
                  }
                >
                  {item.cta}
                </button>
              </article>
            ))}
          </section>
        </main>
      </div>
    )
  }

  const isSignup = mode === 'signup'
  const isForgotPassword = mode === 'forgot-password'
  const isResetSent = mode === 'reset-sent'
  const isSetNewPassword = mode === 'set-new-password'
  const isPasswordUpdated = mode === 'password-updated'
  const confirmationState = !confirmPassword
    ? ''
    : password === confirmPassword
      ? 'validation-success'
      : 'validation-error'

  if (isSetNewPassword) {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <header className="auth-header">
            <p className="brand">PSC Quest</p>
            <h1>Set new password</h1>
            <p className="subtitle">Enter and confirm your new password.</p>
          </header>

          <form onSubmit={handleUpdatePassword}>
            <label className="field">
              <span>New password</span>
              <div className="password-input">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your new password"
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  className="visibility-button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <EyeIcon hidden={!showPassword} />
                </button>
              </div>
            </label>

            <label className={`field ${confirmationState}`}>
              <span>Confirm new password</span>
              <input
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Re-enter your new password"
                minLength={8}
                required
              />
              {confirmationState === 'validation-error' && (
                <span className="validation-message validation-error">Passwords do not match.</span>
              )}
            </label>

            {message && <p className={`form-message ${message.type}`}>{message.text}</p>}

            <button className="primary-button" type="submit" disabled={loading}>
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>

          <p className="switch-mode">
            <button type="button" onClick={handleRecoveryBackToLogin}>Back to Login</button>
          </p>
        </section>
      </main>
    )
  }

  if (isPasswordUpdated) {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <header className="auth-header">
            <p className="brand">PSC Quest</p>
            <h1>Password updated</h1>
            <p className="subtitle">Your password has been updated successfully. You can now log in with your new password.</p>
          </header>

          <p className="switch-mode">
            <button type="button" onClick={() => changeMode('login')}>Back to Login</button>
          </p>
        </section>
      </main>
    )
  }

  if (isForgotPassword) {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <header className="auth-header">
            <p className="brand">PSC Quest</p>
            <h1>Forgot your password?</h1>
            <p className="subtitle">
              Enter your email address and we’ll send you a password reset link.
            </p>
          </header>

          <form onSubmit={handleForgotPassword}>
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>

            {message && <p className={`form-message ${message.type}`}>{message.text}</p>}

            <button className="primary-button" type="submit" disabled={loading}>
              {loading ? 'Please wait…' : 'Send Reset Link'}
            </button>
          </form>

          <p className="switch-mode">
            <button type="button" onClick={() => changeMode('login')}>
              Back to Login
            </button>
          </p>
        </section>
      </main>
    )
  }

  if (isResetSent) {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <header className="auth-header">
            <p className="brand">PSC Quest</p>
            <h1>Check your email</h1>
            <p className="subtitle">
              We sent a password reset link to {email}. Please check your inbox.
            </p>
          </header>

          <p className="switch-mode">
            <button type="button" onClick={() => changeMode('login')}>
              Back to Login
            </button>
          </p>
        </section>
      </main>
    )
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <header className="auth-header">
          <p className="brand">PSC Quest</p>
          <h1>{isSignup ? 'Create your account' : 'Welcome Back'}</h1>
          <p className="subtitle">
            {isSignup
              ? 'Sign up to start practicing PSC questions'
              : 'Sign in to continue to your PSC Quest'}
          </p>
        </header>

        <form onSubmit={handleSubmit}>
          {isSignup && (
            <label className="field">
              <span>Full Name</span>
              <input
                type="text"
                placeholder="Enter full name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                autoComplete="name"
                required
              />
            </label>
          )}

          <label className="field">
            <span>Email</span>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </label>

          <label className="field">
            <span>Password</span>
            <div className="password-input">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                minLength={8}
                required
              />
              <button
                className="visibility-button"
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <EyeIcon hidden={!showPassword} />
              </button>
            </div>
          </label>

          {!isSignup && (
            <div className="forgot-password-row">
              <button type="button" onClick={() => changeMode('forgot-password')}>
                Forgot password?
              </button>
            </div>
          )}

          {isSignup && (
            <label className={`field ${confirmationState}`}>
              <span>Confirm your password</span>
              <div className="password-input">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
                <button
                  className="visibility-button"
                  type="button"
                  onClick={() => setShowConfirmPassword((visible) => !visible)}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  <EyeIcon hidden={!showConfirmPassword} />
                </button>
              </div>
              {confirmationState === 'validation-error' && (
                <p className="validation-message">Passwords do not match</p>
              )}
            </label>
          )}

          {message && <p className={`form-message ${message.type}`}>{message.text}</p>}

          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? 'Please wait…' : isSignup ? 'Sign Up' : 'Login'}
          </button>
        </form>

        <p className="switch-mode">
          {isSignup ? 'Already have an account? ' : "Don't have an account? "}
          <button type="button" onClick={() => changeMode(isSignup ? 'login' : 'signup')}>
            {isSignup ? 'Login' : 'Sign up'}
          </button>
        </p>
      </section>
    </main>
  )
}

export default App
