'use client'

import { asset, copies, home, playUrl, privacyUrl, type Locale } from '../content'
import { Icon } from './art'
import { branded, Logo, Title } from './brand'
import { Measurement } from './consent'
import { LanguageMenu } from './header-menu'
import { LaunchSignup } from './launch'
import { launchForms, stores } from './launch-config'
import { launchCopy } from './launch-copy'
import { usePageLanguage } from './use-page-language'
import './campaign.css'

// Where ads lead: one promise, what it looks like and one action. Kept out of search results.
export function Campaign({ initialLocale }: { initialLocale: Locale }) {
  const { locale, change } = usePageLanguage(initialLocale, 'campaign')
  const t = copies[locale]
  const launch = launchCopy[locale]
  const review = process.env.NEXT_PUBLIC_BREVO_REVIEW === '1'
  return (
    <div className="campaign">
      <header>
        <a className="brand" href={home(locale)}>
          <Logo />
        </a>
        <LanguageMenu locale={locale} label={t.lang} change={change} />
      </header>
      <main id="top">
        <div className="campaign-text">
          <Title lines={t.front.h1} />
          <p>{t.front.subtitle}</p>
        </div>
        <figure>
          <img src={asset('table.webp')} width="1600" height="800" alt="" fetchPriority="high" />
          <img
            src={asset('table-pair.webp')}
            width="1728"
            height="808"
            alt={t.arAlt}
            fetchPriority="high"
          />
          <figcaption>{t.illustration}</figcaption>
        </figure>
        <div className="campaign-action release-next">
          {stores.android ? (
            <a className="btn" id="get-app" href={stores.android}>
              <Icon name="phone" />
              {launch.tryFree}
            </a>
          ) : (
            <>
              <h2>{launch.heading}</h2>
              <p>
                {t.appStage}. {launch.intro}
              </p>
              {launchForms ? (
                <LaunchSignup
                  key={locale}
                  short
                  language={locale}
                  action={review ? undefined : launchForms[locale]}
                />
              ) : (
                <p>{launch.mailStatus}</p>
              )}
            </>
          )}
          <a className="forward" href={playUrl(locale)} data-measure="play_click">
            {t.world.open} <Icon name="next" />
          </a>
        </div>
      </main>
      <footer>
        <span>{branded('© ' + new Date().getFullYear() + ' Lubbli · Glaucia Lemos')}</span>
        <a href={privacyUrl(locale)}>{t.privacyTitle}</a>
      </footer>
      <Measurement locale={locale} area="campaign" />
    </div>
  )
}
