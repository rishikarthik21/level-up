import { useId, useRef, useState } from 'react'
import { Eye, EyeOff, Loader2, Lock, Sparkles } from 'lucide-react'
import type {
  ApiFieldErrors,
  LoginPayload,
  RegisterPayload,
} from '../../api/types'

type AuthMode = 'login' | 'register'

interface AuthViewProps {
  isSubmitting: boolean
  authError: string | null
  fieldErrors: ApiFieldErrors
  onLogin: (payload: LoginPayload) => Promise<boolean>
  onRegister: (payload: RegisterPayload) => Promise<boolean>
  onClearErrors: () => void
}

export function AuthView({
  isSubmitting,
  authError,
  fieldErrors,
  onLogin,
  onRegister,
  onClearErrors,
}: AuthViewProps) {
  const formId = useId()
  const usernameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)

  const [mode, setMode] = useState<AuthMode>('login')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)

  const switchMode = (nextMode: AuthMode) => {
    if (nextMode === mode) return
    setMode(nextMode)
    setLocalError(null)
    onClearErrors()
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLocalError(null)

    const trimmedUsername = username.trim()
    const trimmedEmail = email.trim()

    if (!trimmedUsername) {
      setLocalError('Please enter your username.')
      usernameRef.current?.focus()
      return
    }

    if (mode === 'register' && !trimmedEmail) {
      setLocalError('Please enter your email address.')
      emailRef.current?.focus()
      return
    }

    if (!password) {
      setLocalError('Please enter your password.')
      passwordRef.current?.focus()
      return
    }

    if (mode === 'login') {
      await onLogin({ username: trimmedUsername, password })
    } else {
      await onRegister({
        username: trimmedUsername,
        email: trimmedEmail,
        password,
      })
    }
  }

  const bannerError = localError ?? authError
  const usernameError = fieldErrors.username?.[0]
  const emailError = fieldErrors.email?.[0]
  const passwordError = fieldErrors.password?.[0]

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#090A0F] px-4 py-10 text-zinc-100">
      {/* Subtle top indigo glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-80 w-[560px] -translate-x-1/2 rounded-full bg-indigo-500/12 blur-3xl"
      />

      <div className="relative w-full max-w-[420px]">
        {/* Brand Header */}
        <div className="mb-7 flex flex-col items-center text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-[0_0_28px_-4px_rgba(129,140,248,0.65)]">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-3.5 text-xl font-semibold tracking-[0.06em] text-zinc-50">
            LEVEL UP
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            {mode === 'login'
              ? 'Sign in to access your personal productivity OS'
              : 'Create your account to sync habits, fitness, study & journal'}
          </p>
        </div>

        {/* Auth Card */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#11131C] p-6 shadow-[0_1px_0_0_rgba(255,255,255,0.03)_inset,0_20px_48px_-20px_rgba(0,0,0,0.75)] sm:p-7">
          {/* Mode Switcher */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 gap-1 rounded-xl border border-white/[0.06] bg-[#0D0F16] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => switchMode('login')}
              className={[
                'min-h-[38px] rounded-lg text-xs font-medium transition-colors',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400',
                mode === 'login'
                  ? 'border border-indigo-400/30 bg-indigo-500/20 text-indigo-100'
                  : 'border border-transparent text-zinc-400 hover:text-zinc-200',
              ].join(' ')}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              onClick={() => switchMode('register')}
              className={[
                'min-h-[38px] rounded-lg text-xs font-medium transition-colors',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400',
                mode === 'register'
                  ? 'border border-indigo-400/30 bg-indigo-500/20 text-indigo-100'
                  : 'border border-transparent text-zinc-400 hover:text-zinc-200',
              ].join(' ')}
            >
              Create account
            </button>
          </div>

          {bannerError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300"
            >
              {bannerError}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-5 space-y-4"
          >
            <div>
              <label
                htmlFor={`${formId}-username`}
                className="mb-1.5 block text-xs font-medium text-zinc-300"
              >
                Username
              </label>
              <input
                ref={usernameRef}
                id={`${formId}-username`}
                name="username"
                type="text"
                required
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={username}
                onChange={(event) => {
                  setUsername(event.target.value)
                  if (localError || authError) {
                    setLocalError(null)
                    onClearErrors()
                  }
                }}
                aria-invalid={usernameError ? 'true' : undefined}
                aria-describedby={
                  usernameError ? `${formId}-username-err` : undefined
                }
                placeholder="Enter your username"
                className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
              />
              {usernameError && (
                <p
                  id={`${formId}-username-err`}
                  className="mt-1.5 text-xs text-rose-400"
                >
                  {usernameError}
                </p>
              )}
            </div>

            {mode === 'register' && (
              <div>
                <label
                  htmlFor={`${formId}-email`}
                  className="mb-1.5 block text-xs font-medium text-zinc-300"
                >
                  Email
                </label>
                <input
                  ref={emailRef}
                  id={`${formId}-email`}
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    if (localError || authError) {
                      setLocalError(null)
                      onClearErrors()
                    }
                  }}
                  aria-invalid={emailError ? 'true' : undefined}
                  aria-describedby={
                    emailError ? `${formId}-email-err` : undefined
                  }
                  placeholder="you@example.com"
                  className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                />
                {emailError && (
                  <p
                    id={`${formId}-email-err`}
                    className="mt-1.5 text-xs text-rose-400"
                  >
                    {emailError}
                  </p>
                )}
              </div>
            )}

            <div>
              <label
                htmlFor={`${formId}-password`}
                className="mb-1.5 block text-xs font-medium text-zinc-300"
              >
                Password
              </label>
              <div className="relative">
                <input
                  ref={passwordRef}
                  id={`${formId}-password`}
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={
                    mode === 'login' ? 'current-password' : 'new-password'
                  }
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    if (localError || authError) {
                      setLocalError(null)
                      onClearErrors()
                    }
                  }}
                  aria-invalid={passwordError ? 'true' : undefined}
                  aria-describedby={
                    passwordError ? `${formId}-password-err` : undefined
                  }
                  placeholder={
                    mode === 'login'
                      ? 'Enter your password'
                      : 'Minimum 8 characters'
                  }
                  className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] py-2 pl-3.5 pr-11 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {passwordError && (
                <p
                  id={`${formId}-password-err`}
                  className="mt-1.5 text-xs text-rose-400"
                >
                  {passwordError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2.5 text-sm font-medium text-white shadow-[0_8px_24px_-6px_rgba(99,102,241,0.55)] transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
            >
              {isSubmitting ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  {mode === 'login' ? 'Signing in...' : 'Creating account...'}
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  {mode === 'login' ? 'Sign in' : 'Create account'}
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
