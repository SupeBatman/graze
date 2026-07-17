import { useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { IconApple } from '../components/Icons'
import { Logo } from '../components/Logo'
import { ErrorView } from '../components/ErrorView'
import { isLocalMode, LOCAL_DEV_OTP } from '../lib/dataMode'
import { useApp } from '../store/AppContext'

export function SignInScreen() {
  const {
    signInWithApple,
    sendEmailOtp,
    verifyEmailOtp,
    authError,
    emailSent,
    configError,
  } = useApp()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)

  if (configError) {
    return (
      <div className="screen screen--centered">
        <ErrorView message={configError} />
      </div>
    )
  }

  const handleApple = async () => {
    setBusy(true)
    try {
      await signInWithApple()
    } finally {
      setBusy(false)
    }
  }

  const handleSendCode = async () => {
    if (!email.trim()) return
    setBusy(true)
    try {
      await sendEmailOtp(email)
    } finally {
      setBusy(false)
    }
  }

  const handleVerify = async () => {
    if (!email.trim() || !code.trim()) return
    setBusy(true)
    try {
      await verifyEmailOtp(email, code)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="screen screen--centered">
      <div className="sign-in">
        <Logo size={64} className="sign-in-logo" />
        <h1 className="wordmark">Graze</h1>
        <p className="sign-in-sub">Know what to eat, any time of day.</p>
        {isLocalMode() && (
          <p className="local-badge">Local database — use code {LOCAL_DEV_OTP}</p>
        )}

        {Capacitor.isNativePlatform() && (
          <button
            type="button"
            className="btn btn--primary btn--apple"
            onClick={() => void handleApple()}
            disabled={busy}
          >
            <IconApple />
            Sign in with Apple
          </button>
        )}

        {!emailSent ? (
          <div className="email-form">
            <input
              type="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => void handleSendCode()}
              disabled={busy || !email.trim()}
            >
              Continue with email
            </button>
          </div>
        ) : (
          <div className="email-form">
            <p className="body-muted">
              {isLocalMode()
                ? `Enter code ${LOCAL_DEV_OTP} for ${email}`
                : `Enter the code sent to ${email}`}
            </p>
            <input
              type="text"
              inputMode="numeric"
              className="input"
              placeholder="123456"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              autoComplete="one-time-code"
            />
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => void handleVerify()}
              disabled={busy || !code.trim()}
            >
              Verify code
            </button>
            <button
              type="button"
              className="text-link"
              onClick={() => {
                setCode('')
                void handleSendCode()
              }}
            >
              Resend code
            </button>
          </div>
        )}

        {authError && <p className="form-error">{authError}</p>}
      </div>
    </div>
  )
}
