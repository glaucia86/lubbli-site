'use client'

import { useEffect, useRef, useState } from 'react'
import {
  activityUrl,
  asset,
  cancelUrl,
  copies,
  home,
  locales,
  privacyUrl,
  type Locale,
} from '../content'
import cancel from '../content/cancel.json'
import { Icon } from './art'
import { branded } from './brand'
import { launchForms, stores } from './launch-config'
import { launchCopy } from './launch-copy'
import { Share } from './share'
import './launch.css'

function SparkleMail() {
  return (
    <svg className="release-art" viewBox="0 0 168 130" aria-hidden="true" focusable="false">
      <g strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 80Q38 82 53 61M9 97Q37 98 56 77" fill="none" stroke="#c4c1ff" strokeWidth="5" />
        <g transform="rotate(-13 95 72)">
          <rect x="47" y="38" width="103" height="74" rx="14" fill="#9e99fb" />
          <rect x="47" y="32" width="103" height="74" rx="14" fill="#e4deff" />
          <path d="M49 100 85 64Q99 52 112 64L147 101Q144 106 135 106H61Q54 106 49 100" fill="#f0f2ff" />
          <path d="M47 46Q47 32 61 32H136Q150 32 150 46L107 81Q99 88 90 81Z" fill="#c6beff" />
          <path d="M47 44Q47 32 61 32H136Q150 32 150 44L107 74Q99 81 90 74Z" fill="#fff" />
          <path
            d="m99 55 6 12 13 2-10 10 3 13-12-6-12 6 2-13-9-10 13-2Z"
            fill="#ffca38"
            stroke="#ffb229"
            strokeWidth="4"
          />
        </g>
        <path d="M34 15v23M23 26h22M146 102v18m-9-9h18" stroke="#ffdc59" strokeWidth="6" />
        <circle cx="70" cy="16" r="5" fill="#82f3ce" />
        <circle cx="26" cy="56" r="3" fill="white" />
      </g>
    </svg>
  )
}

function Platform({ platform }: { platform: 'android' | 'iphone' }) {
  return (
    <svg aria-hidden="true" width="39" height="39" viewBox="0 0 40 40" fill="none">
      {platform === 'android' ? (
        <g>
          <path fill="#4dc7ff" d="M5 4Q4 5 4 8v24q0 3 1 4l16-16Z" />
          <path fill="#5be7a5" d="M5 4q2-3 6-1l18 10-8 7Z" />
          <path fill="#ffce45" d="m21 20 8-7 7 4q4 3 0 6l-7 4Z" />
          <path fill="#ff6975" d="m5 36 16-16 8 7-18 10q-4 2-6-1Z" />
        </g>
      ) : (
        <g>
          <rect x="1" y="1" width="38" height="38" rx="10" fill="#178cf6" />
          <path
            d="m17 9 3 5M22 9 13 25m-2 4-1 2m13-12 7 12M7 25h15m7 0h4"
            stroke="white"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  )
}

const devices = { android: 'Android', iphone: 'iPhone' }
const storeNames = { android: 'Google Play', iphone: 'App Store' }

export function StoreLinks({ locale, showStores = false }: { locale: Locale; showStores?: boolean }) {
  const t = launchCopy[locale]
  return (
    <div className="store-links">
      {(['android', 'iphone'] as const).map((platform) => {
        const url = stores[platform]
        const status = url ? t.download : t[platform]
        return (
          <a
            key={platform}
            data-platform={platform}
            href={url ?? '#launch'}
            aria-label={
              showStores ? `${storeNames[platform]}, ${devices[platform]} · ${status}` : undefined
            }
          >
            <Platform platform={platform} />
            <strong>{showStores ? storeNames[platform] : devices[platform]}</strong>
            <span aria-hidden="true">•</span>
            {status}
            {url && ' ↗'}
          </a>
        )
      })}
    </div>
  )
}

function StoreBadge({ platform, locale }: { platform: 'android' | 'iphone'; locale: Locale }) {
  const t = launchCopy[locale]
  const url = stores[platform]
  const badge = (
    <>
      <Platform platform={platform} />
      <span>
        <small>{devices[platform]}</small>
        <strong>{storeNames[platform]}</strong>
      </span>
    </>
  )
  return (
    <li data-platform={platform}>
      {url ? (
        <a href={url} className="release-store" rel="noopener noreferrer">
          {badge}
          <strong>{t.download} ↗</strong>
        </a>
      ) : (
        <div className="release-store">
          {badge}
          <strong className="release-state">{t[platform]}</strong>
        </div>
      )}
    </li>
  )
}

const languages = { en: 'English', 'pt-BR': 'Português', es: 'Español' }

// Keep Brevo's public _COUNTRY values. Only the labels and ordering change by language.
const regions = (
  'ad ae af ag ai al am ao aq ar as at au aw ax az ba bb bd be bf bg bh bi bj bl bm bn bo bq br bs bt bv bw by bz ' +
  'ca cc cd cf cg ch ci ck cl cm cn co cr cu cv cw cx cy cz de dj dk dm do dz ea ec ee eg eh er es et fi fj fk fm fo fr ' +
  'ga gb gd ge gf gg gh gi gl gm gn gp gq gr gs gt gu gw gy hk hm hn hr ht hu ic id ie il im in io iq ir is it ' +
  'je jm jo jp ke kg kh ki km kn kp kr kw ky kz la lb lc li lk lr ls lt lu lv ly ma mc md me mf mg mh mk ml mm mn mo mp mq mr ms mt mu mv mw mx my mz ' +
  'na nc ne nf ng ni nl no np nr nu nz om pa pe pf pg ph pk pl pm pn pr ps pt pw py qa re ro rs ru rw ' +
  'sa sb sc sd se sg sh si sj sk sl sm sn so sr ss st sv sx sy sz tc td tf tg th tj tk tl tm tn to tr tt tv tw tz ' +
  'ua ug um us uy uz va vc ve vg vi vn vu wf ws xk ye yt za zm zw'
).split(' ')

function Country({ language }: { language: Locale }) {
  const t = launchCopy[language]
  const names = new Intl.DisplayNames(language, { type: 'region' })
  const order = new Intl.Collator(language)
  const countries = regions
    .map((code) => ({ code, name: names.of(code.toUpperCase()) ?? code }))
    .sort((a, b) => order.compare(a.name, b.name))
  return (
    <label>
      {t.country}
      <select name="_COUNTRY" defaultValue="" autoComplete="off">
        <option value="">{t.chooseCountry}</option>
        {countries.map(({ code, name }) => (
          <option key={code} value={code}>
            {name}
          </option>
        ))}
      </select>
    </label>
  )
}

// Both preview modes omit the form itself so Enter cannot submit an address.
export function LaunchSignup({
  language,
  action,
  short = false,
}: {
  language: Locale
  action?: string
  short?: boolean
}) {
  const t = launchCopy[language]
  const [status, setStatus] = useState<'ready' | 'sending' | 'sent' | 'failed'>('ready')

  const fieldset = useRef<HTMLFieldSetElement>(null)
  // Suggest the device in the parent's hands. Either choice stays one tap away.
  useEffect(() => {
    if (!short) return
    const apple = /iPhone|iPad|Macintosh/.test(navigator.userAgent)
    const choice = fieldset.current?.querySelector<HTMLInputElement>(`input[value="${apple ? 2 : 1}"]`)
    if (choice) choice.checked = true
  }, [short])

  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!action || status === 'sending') return
    const body = new URLSearchParams()
    new FormData(event.currentTarget).forEach((value, name) => body.append(name, String(value)))
    setStatus('sending')
    try {
      const response = await fetch(action, {
        method: 'POST',
        body,
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(20000),
      })
      const accepted = response.ok && (await response.json())?.success === true
      setStatus(accepted ? 'sent' : 'failed')
      if (accepted) window.dispatchEvent(new Event('lubbli:signup'))
    } catch {
      setStatus('failed')
    }
  }

  if (status === 'sent')
    return (
      <p lang={language} className="signup-result" role="status">
        <Icon name="check" />
        {t.sent}
      </p>
    )
  const fields = (
    <>
      <label>
        {t.email}
        <input
          type="email"
          name="EMAIL"
          placeholder="alex@example.com"
          autoComplete={action ? 'email' : 'off'}
          required
          aria-describedby="launch-help"
        />
      </label>
      {!short && <Country language={language} />}
      <p id="launch-help">{t.help}</p>
      <fieldset ref={fieldset}>
        <legend>{t.platform}</legend>
        {(['android', 'iphone'] as const).map((device) => (
          <label key={device}>
            <input
              type="radio"
              name="LUBBLI_PLATAFORMA"
              value={device === 'android' ? '1' : '2'}
              required
            />
            <Platform platform={device} />
            {devices[device]}
          </label>
        ))}
      </fieldset>
      <p id="launch-retention">
        {short ? <a href={privacyUrl(language) + '#email'}>{t.privacy}</a> : t.retention}
      </p>
      <label className="draft-consent">
        <input type="checkbox" name="OPT_IN" value="1" required aria-describedby="launch-retention" />
        {t.consent}
      </label>
      <button
        type={action ? 'submit' : 'button'}
        className="btn"
        disabled={!action || status === 'sending'}
      >
        {status === 'sending' ? t.sending : t.send}
        <Icon name="next" />
      </button>
    </>
  )
  return action ? (
    <form className="release-fields" lang={language} method="post" action={action} onSubmit={submit}>
      {fields}
      {status === 'failed' && (
        <p className="signup-result" role="alert">
          {t.failed}
        </p>
      )}
      <input
        type="text"
        hidden
        tabIndex={-1}
        autoComplete="off"
        name="email_address_check"
        defaultValue=""
      />
      <input type="hidden" name="locale" value={language === 'pt-BR' ? 'pt' : language} />
      <input type="hidden" name="html_type" value="simple" />
    </form>
  ) : (
    <div className="release-fields release-draft" lang={language}>
      {fields}
      <p className="draft-notice">
        <Icon name="shield" />
        {t.preview}
      </p>
    </div>
  )
}

function Alerts({ locale, preview }: { locale: Locale; preview: boolean }) {
  const [language, setLanguage] = useState(locale)
  const [open, setOpen] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const t = launchCopy[locale]
  const src = preview ? undefined : launchForms?.[language]
  const formCopy = launchCopy[language]
  const action = process.env.NEXT_PUBLIC_BREVO_REVIEW === '1' ? undefined : src
  useEffect(() => {
    if (!open) return
    panel.current?.focus({ preventScroll: true })
    toggle.current?.scrollIntoView({ block: 'start' })
  }, [open])
  const steps = [
    { icon: 'heart', body: t.policy },
    { icon: 'check', body: t.confirm },
    { icon: 'star', body: t.retention },
  ] as const
  return (
    <article className="release-alerts" aria-labelledby="release-letter-title">
      <div className="release-letter">
        <h3 id="release-letter-title">{t.letter}</h3>
        <p>
          {src || preview ? t.invitation : <span className="release-pending">{t.pending}</span>}{' '}
          <a className="release-privacy" href={privacyUrl(locale) + '#email'}>
            {copies[locale].privacyTitle}
          </a>
          {' · '}
          <a className="release-privacy" href={cancelUrl(locale)}>
            {cancel[locale].link}
          </a>
        </p>
        {src && (
          <button
            ref={toggle}
            type="button"
            className="btn"
            aria-expanded={open}
            aria-controls="release-notify"
            onClick={() => setOpen(!open)}
          >
            {t.notify}
            <span aria-hidden="true">{open ? '−' : '+'}</span>
          </button>
        )}
        {!preview && (stores.android || !src) && (
          <a className="btn" href={stores.android ?? '#play-at-home'}>
            <Icon name={stores.android ? 'phone' : 'heart'} />
            {stores.android ? t.tryFree : t.keep}
          </a>
        )}
        {!preview && (
          <Share
            locale={locale}
            path={home(locale)}
            text={stores.android || stores.iphone ? t.shareLive : t.shareText}
          />
        )}
      </div>
      {(src || preview) && (
        <div
          id="release-notify"
          ref={panel}
          role="region"
          aria-label={formCopy.formTitle}
          tabIndex={-1}
          hidden={!open && !preview}
        >
          <div className="signup-banner" lang={language}>
            <div>
              <h4>{formCopy.heading}</h4>
              <p>{formCopy.introMail}</p>
            </div>
            <img width="150" height="150" alt="" src={asset('wave.webp')} />
          </div>
          <div className="release-language" role="group" aria-label={formCopy.language} lang={language}>
            <span>
              <Icon name="globe" /> {formCopy.language}
            </span>
            {locales.map((code) => (
              <button
                type="button"
                key={code}
                lang={code}
                aria-pressed={code === language}
                onClick={() => setLanguage(code)}
              >
                {languages[code]}
              </button>
            ))}
          </div>
          {(preview || open) && <LaunchSignup key={language} language={language} action={action} />}
        </div>
      )}
      <details>
        <summary>
          <Icon name="shield" />
          {t.privacy}
          <Icon name="down" />
        </summary>
        <ol>
          {steps.map(({ icon, body }, i) => (
            <li key={icon}>
              <h4>
                <Icon name={icon} />
                {t.steps[i]}
              </h4>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </details>
    </article>
  )
}

export function Launch({ locale, forFamily = false }: { locale: Locale; forFamily?: boolean }) {
  const t = launchCopy[locale]
  const [preview, setPreview] = useState(false)
  const signup = !stores.android && !!launchForms
  useEffect(() => {
    if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
      setPreview(new URLSearchParams(location.search).get('preview') === 'brevo')
    }
  }, [])
  return (
    <section id="launch" className="release" aria-labelledby="releaseTitle">
      <div className="release-sky">
        <div className="release-intro">
          <div>
            <h2 id="releaseTitle">{t.title}</h2>
            <p>{stores.android || stores.iphone ? t.live : t.intro}</p>
          </div>
          <SparkleMail />
        </div>
        <ul className="release-badges">
          <StoreBadge locale={locale} platform="android" />
          <StoreBadge locale={locale} platform="iphone" />
        </ul>
        {!forFamily && !preview && (
          <div className="release-next">
            <div className="release-email">
              <h3>{t.mailHeading}</h3>
              <p>{branded(launchForms ? t.introMail : t.mailStatus)}</p>
              {!stores.android && !launchForms && <p>{t.keepIntro}</p>}
            </div>
            {signup && launchForms && (
              <LaunchSignup
                key={'signup-' + locale}
                short
                language={locale}
                action={process.env.NEXT_PUBLIC_BREVO_REVIEW === '1' ? undefined : launchForms[locale]}
              />
            )}
            {(stores.android || !launchForms) && (
              <a
                className="btn release-action"
                href={stores.android ?? activityUrl(locale) + '#play-at-home'}
              >
                <Icon name={stores.android ? 'phone' : 'heart'} />
                {stores.android ? t.tryFree : t.keep}
              </a>
            )}
            <Share
              key={locale}
              locale={locale}
              path={home(locale)}
              text={stores.android || stores.iphone ? t.shareLive : t.shareText}
            />
            {!signup && (
              <>
                <a className="release-info" id="join" href={activityUrl(locale) + '#launch'}>
                  {launchForms ? t.notify : t.details} <span aria-hidden="true">→</span>
                </a>
                <a href="#site-privacy" className="privacy-btn">
                  {copies[locale].privacyLink}
                </a>
              </>
            )}
            {stores.android && (
              <a className="release-info" href={activityUrl(locale) + '#play-at-home'}>
                {t.keep}
              </a>
            )}
          </div>
        )}
        {(forFamily || preview) && <Alerts key={locale} locale={locale} preview={preview} />}
      </div>
    </section>
  )
}
