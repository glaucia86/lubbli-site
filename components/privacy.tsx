import cancel from '../content/cancel.json'
import { asset, cancelUrl, contactEmail, copies, type Locale } from '../content'
import { Icon, wave } from './art'
import { ConsentSettings } from './consent-settings'
import { InnerHeader } from './inner-header'
import { launchForms } from './launch-config'
import { services } from './measurement'
import { notices } from './privacy-copy'
import { Footer } from './story'
import './privacy.css'

const icons = {
  play: 'play',
  camera: 'table',
  visits: 'check',
  email: 'heart',
  hosting: 'globe',
  app: 'star',
  rights: 'shield',
} as const
const topics = Object.keys(icons) as (keyof typeof icons)[]

const measured = Object.values(services).some(Boolean)

export function Privacy({ locale }: { locale: Locale }) {
  const n = notices[locale]
  return (
    <div className="privacy-page">
      <InnerHeader locale={locale} page="privacy" />
      <main>
        <div className="privacy-hero">
          <div className="wrap">
            <div>
              <span className="tag">
                <Icon name="shield" />
                {n.badge}
              </span>
              <h1>{copies[locale].privacyTitle}</h1>
              <time dateTime="2026-12-28">{n.date}</time>
              <a className="forward" href="#rights">
                {n.send} <Icon name="arrow" />
              </a>
            </div>
            <div className="privacy-kids">
              <img src={asset('buddies.webp')} width="900" height="900" alt="" />
              <div>
                <h2>
                  <Icon name="book" />
                  {n.children}
                </h2>
                <p>{n.say}</p>
              </div>
            </div>
          </div>
          {wave}
        </div>
        <div className="privacy-body wrap">
          <nav aria-label={n.index}>
            <h2>{n.index}</h2>
            {topics.map((id) => (
              <a key={id} href={'#' + id}>
                <Icon name={icons[id]} />
                {n.sections[id][0]}
              </a>
            ))}
          </nav>
          <div className="privacy-text">
            {topics.map((id) => {
              const [heading, first, second] = n.sections[id]
              return (
                <section key={id} id={id} aria-labelledby={id + '-title'} tabIndex={-1}>
                  <h2 id={id + '-title'}>
                    <Icon name={icons[id]} />
                    {heading}
                  </h2>
                  {id === 'email' && <strong>{launchForms ? n.open : n.closed}</strong>}
                  {id === 'visits' && !measured ? (
                    <p>{n.unmeasured}</p>
                  ) : (
                    <>
                      <p>{first}</p>
                      <p>{second}</p>
                    </>
                  )}
                  {id === 'visits' && <ConsentSettings locale={locale} />}
                  {id === 'visits' && measured && (
                    <div className="privacy-help">
                      <a href="https://policies.google.com/privacy">Google ↗</a>
                      <a href="https://www.facebook.com/privacy/policy/">Meta ↗</a>
                      <a href="https://www.tiktok.com/legal/privacy-policy">TikTok ↗</a>
                    </div>
                  )}
                  {id === 'email' && (
                    <div className="privacy-help">
                      <a href={cancelUrl(locale)}>{cancel[locale].link}</a>
                      <a href={'mailto:' + contactEmail}>{contactEmail}</a>
                      <a href="https://www.brevo.com/legal/privacypolicy/">Brevo ↗</a>
                    </div>
                  )}
                  {id === 'hosting' && (
                    <a href="https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages">
                      GitHub Pages ↗
                    </a>
                  )}
                  {id === 'app' && (
                    <a href="https://developers.google.com/ar/develop/play-safety-label">
                      Google ARCore ↗
                    </a>
                  )}
                  {id === 'rights' && (
                    <div className="privacy-help">
                      <a className="btn" href={'mailto:' + contactEmail}>
                        {n.contact}
                      </a>
                      <a href="https://www.gov.br/anpd/pt-br/fluxo-da-peticao-do-titular">
                        {n.petition} ↗
                      </a>
                      <a href="https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm">
                        {n.law} ↗
                      </a>
                    </div>
                  )}
                </section>
              )
            })}
          </div>
        </div>
      </main>
      <Footer locale={locale} inner />
    </div>
  )
}
