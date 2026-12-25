'use client'

import { useState } from 'react'
import { activityUrl, copies, type Locale } from '../content'
import { branded } from './brand'
import { launchForms, stores } from './launch-config'
import { launchCopy } from './launch-copy'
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

export function StoreLinks({ locale }: { locale: Locale }) {
  const t = launchCopy[locale]
  return (
    <div className="store-links">
      {(['android', 'iphone'] as const).map((platform) => (
        <a key={platform} data-platform={platform} href={stores[platform] ?? '#launch'}>
          <Platform platform={platform} />
          <strong>{devices[platform]}</strong>
          <span aria-hidden="true">•</span>
          {stores[platform] ? t.download + ' ↗' : t[platform]}
        </a>
      ))}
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
        <strong>{platform === 'android' ? 'Google Play' : 'App Store'}</strong>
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

function Alerts({ locale }: { locale: Locale }) {
  const [language, setLanguage] = useState(locale)
  const [open, setOpen] = useState(false)
  const t = launchCopy[locale]
  const src = launchForms?.[language]
  return (
    <div className="release-alerts">
      {src ? (
        <button
          className="btn release-action"
          aria-expanded={open}
          aria-controls="release-notify"
          onClick={() => setOpen(!open)}
        >
          {t.notify}
          <span aria-hidden="true">{open ? '−' : '+'}</span>
        </button>
      ) : (
        <p className="release-pending">{t.pending}</p>
      )}

      {src && (
        <div id="release-notify" hidden={!open}>
          {open && (
            <>
              <h3>{t.formTitle}</h3>
              <p>{t.help}</p>
              <label>
                {t.language}
                <select value={language} onChange={(e) => setLanguage(e.target.value as Locale)}>
                  <option lang="en" value="en">
                    English
                  </option>
                  <option lang="pt-BR" value="pt-BR">
                    Português (Brasil)
                  </option>
                  <option lang="es" value="es">
                    Español
                  </option>
                </select>
              </label>
              <p>{t.policy}</p>
              <p>{t.retention}</p>
              <p>{t.confirm}</p>
              <a href={src} target="_blank" rel="noopener noreferrer">
                {t.openForm} ↗
              </a>
              <iframe
                key={language}
                referrerPolicy="no-referrer"
                src={src}
                title={launchCopy[language].formTitle}
                lang={language}
                sandbox="allow-forms allow-scripts allow-same-origin allow-popups"
                allow="camera 'none'; microphone 'none'; geolocation 'none'"
              />
            </>
          )}
        </div>
      )}
      {!src && (
        <details>
          <summary>{t.privacy}</summary>
          <p>{t.policy}</p>
          <p>{t.retention}</p>
          <p>{t.confirm}</p>
        </details>
      )}
    </div>
  )
}

export function Launch({ locale, forFamily = false }: { locale: Locale; forFamily?: boolean }) {
  const t = launchCopy[locale]
  return (
    <section id="launch" className="release" aria-labelledby="releaseTitle">
      <div className="release-sky">
        <div className="release-intro">
          <div>
            <h2 id="releaseTitle">{branded(t.title)}</h2>
            <p>{stores.android || stores.iphone ? t.live : t.intro}</p>
          </div>
          <SparkleMail />
        </div>
        <ul className="release-badges">
          <StoreBadge locale={locale} platform="android" />
          <StoreBadge locale={locale} platform="iphone" />
        </ul>
        {!forFamily && (
          <div className="release-next">
            <a className="btn release-action" id="join" href={activityUrl(locale) + '#launch'}>
              {launchForms ? t.notify : t.details} <span aria-hidden="true">→</span>
            </a>
            <a href="#site-privacy" className="privacy-btn">
              {copies[locale].privacyLink}
            </a>
          </div>
        )}
        {forFamily && <Alerts key={locale} locale={locale} />}
      </div>
    </section>
  )
}
