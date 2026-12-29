import { asset, copies, stopUrl, type Locale } from '../content'
import { Icon } from './art'
import { stores, launchForms } from './launch-config'
import { launchCopy } from './launch-copy'
import './family-guide.css'

const guide = {
  en: {
    text: 'In the preview, your child picks the drink the dinosaur asks for. At snack time, say “Water, please!” and let your child serve the water.',
    course: 'Adventures',
  },
  'pt-BR': {
    text: 'Na prévia, a criança escolhe a bebida que o filhote pede em inglês. No próximo lanche, diga “Water, please!” e deixe que ela sirva a água.',
    course: 'Aventuras',
  },
  es: {
    text: 'En la prueba, tu peque elige la bebida que pide el dinosaurio. En la merienda, di “Water, please!” y deja que te sirva el agua.',
    course: 'Aventuras',
  },
}

export function FamilyGuide({ locale }: { locale: Locale }) {
  const copy = guide[locale]
  const t = copies[locale]
  const launch = launchCopy[locale]
  const href = stores.android ?? (launchForms ? '#launch' : stopUrl(locale, 'water'))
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
          <h1 id="guide-heading">{t.appDescription}</h1>
          <p>{copy.text}</p>
          <a className="btn" href={href}>
            <Icon name={stores.android ? 'phone' : launchForms ? 'star' : 'play'} />
            {stores.android ? launch.tryFree : launchForms ? launch.notify : launch.play}
          </a>
          {stores.android && <small>{launch.market}</small>}
        </div>
      </div>
      <nav aria-label={t.family}>
        <a href="#parent-hub">
          <Icon name="heart" />
          Parent Hub
        </a>
        <a href="#lessons">
          <Icon name="book" />
          {copy.course}
        </a>
        <a href="#plans">
          <Icon name="star" />
          {t.plansLabel}
        </a>
      </nav>
    </section>
  )
}
