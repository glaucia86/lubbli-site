'use client'

import { useState, useRef, useEffect, type FormEvent } from 'react'
import { asset, copies, home, privacyUrl, type Locale } from '../content'
import copy from '../content/cancel.json'
import { InnerHeader } from './inner-header'
import './cancel.css'

const review = process.env.NEXT_PUBLIC_BREVO_REVIEW === '1'
const enabled = process.env.NEXT_PUBLIC_CANCEL_ENABLED === '1'
const contact = <a href="mailto:hello@lubbli.com">hello@lubbli.com</a>

export function Cancel({ locale }: { locale: Locale }) {
  const t = copy[locale]
  const [step, setStep] = useState<'email' | 'code' | 'done'>('email')
  const [email, setEmail] = useState(review ? 'familia@example.com' : '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const interacted = useRef(false)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    setReady(true)
  }, [])
  useEffect(() => {
    if (interacted.current) heading.current?.focus()
  }, [step])
  const verifying = step === 'code'
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy || (!review && !enabled)) return
    setError('')
    interacted.current = true
    setBusy(true)
    const code = verifying ? String(new FormData(e.currentTarget).get('code')) : undefined
    try {
      if (review) {
        if (verifying && code !== '12345678') return setError(t.invalid)
      } else {
        const res = await fetch('https://avisos.lubbli.com/api/cancel', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, locale, code }),
          credentials: 'omit',
          redirect: 'error',
          signal: AbortSignal.timeout(23000),
        })
        if (res.status === 429) return setError(t.limited)
        if (res.status === 422) return setError(t.invalid)
        if (!res.ok || (await res.json()).status !== (verifying ? 'removed' : 'requested')) throw Error()
      }
      setStep(verifying ? 'done' : 'code')
    } catch {
      setError(t.error)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="cancel-page">
      <InnerHeader locale={locale} page="cancel" />
      <main>
        <section aria-labelledby="cancel-title">
          <img className="cancel-mascot" src={asset('wave.webp')} alt="" width="900" height="900" />
          <div className="cancel-card">
            <h1 id="cancel-title" ref={heading} tabIndex={-1}>
              {step === 'done' ? t.done : verifying ? t.check : t.title}
            </h1>
            {step === 'done' ? (
              <>
                <p>{t.out}</p>
                <a className="btn" href={home(locale)}>
                  {copies[locale].story.back}
                </a>
              </>
            ) : !review && !enabled ? (
              <p>
                {t.error} {contact}.
              </p>
            ) : (
              <>
                <p>{verifying ? t.sent : t.intro}</p>
                <form key={step} onSubmit={submit} aria-busy={busy} method="post">
                  {verifying ? (
                    <label>
                      {t.code}
                      <input
                        name="code"
                        autoComplete="one-time-code"
                        inputMode="numeric"
                        maxLength={8}
                        pattern="[0-9]{8}"
                        required
                        placeholder="00000000"
                        readOnly={busy}
                      />
                    </label>
                  ) : (
                    <label>
                      {t.email}
                      <input
                        type="email"
                        autoComplete={review ? 'off' : 'email'}
                        value={email}
                        maxLength={254}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        placeholder={locale === 'en' ? 'family@example.com' : 'familia@example.com'}
                        readOnly={busy || review}
                      />
                    </label>
                  )}
                  {review && (
                    <small>
                      {t.demo}
                      {verifying ? ' · 12345678' : ''}
                    </small>
                  )}
                  {error && (
                    <p role="alert">
                      {error}
                      {error === t.error && <> {contact}.</>}
                    </p>
                  )}
                  <button className="btn" disabled={!ready || busy}>
                    {busy ? t.busy : verifying ? t.confirm : t.request}
                  </button>
                </form>
                {verifying ? (
                  <button
                    className="cancel-again"
                    disabled={busy}
                    onClick={() => {
                      setError('')
                      setStep('email')
                    }}
                  >
                    {t.back}
                  </button>
                ) : (
                  <p className="cancel-note">{t.pending}</p>
                )}
              </>
            )}
          </div>
        </section>
        <a className="cancel-policy" href={privacyUrl(locale) + '#email'}>
          {copies[locale].privacyTitle}
        </a>
      </main>
    </div>
  )
}
