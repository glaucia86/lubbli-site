import { home, asset, copies, type Locale } from '../content'
import { Icon } from './art'
import { stores, launchForms } from './launch-config'
import { launchCopy } from './launch-copy'
import './family-guide.css'

const guide = {
  en: {
    title: 'English for families',
    text: 'At snack time, ask for water in English. Switch roles and let your child point to the cup or ask for a drink.',
    activity: 'Try a move',
  },
  'pt-BR': {
    title: 'Inglês em família',
    text: 'No lanche, peça água em inglês. Troquem de papel. A criança pode apontar para o copo ou pedir a bebida.',
    activity: 'Brincar em casa',
  },
  es: {
    title: 'Inglés en familia',
    text: 'Pide agua en inglés. Cambien de papel. Tu peque puede señalar el vaso o pedir la bebida.',
    activity: 'Jugar en casa',
  },
}

export function FamilyGuide({ locale }: { locale: Locale }) {
  const copy = guide[locale]
  const t = copies[locale]
  const launch = launchCopy[locale]
  const href = stores.android ?? (launchForms ? '#launch' : home(locale) + '#family')
  return (
    <section id="family-guide" aria-labelledby="guide-heading">
      <div className="guide-cover">
        <div className="guide-scene">
          <img src={asset('buddies.webp')} width="900" height="900" alt="" />
          <span lang="en" className="toy">
            Water, please!
          </span>
        </div>
        <div className="guide-copy">
          <h1 id="guide-heading">{copy.title}</h1>
          <p>{copy.text}</p>
          <a className="btn" href={href}>
            <Icon name={stores.android ? 'phone' : launchForms ? 'star' : 'play'} />
            {stores.android ? launch.tryFree : launchForms ? launch.notify : launch.play}
          </a>
          {stores.android && <small>{launch.market}</small>}
        </div>
      </div>
      <nav aria-label={t.family}>
        <a href="#play-at-home">
          <Icon name="jump" />
          {copy.activity}
        </a>
        <a href="#parent-hub">
          <Icon name="book" />
          Parent Hub
        </a>
        <a href="#plans">
          <Icon name="star" />
          {t.plansLabel}
        </a>
      </nav>
    </section>
  )
}
