import type { Copy } from '../content'
export function Credits({ t }: { t: Copy }) {
  return (
    <details>
      <summary>{t.credits}</summary>
      <div className="credits">
        <span lang="en">Hello! · Jump! · Dance! · Spin! · What would you like?</span> · Tess (OpenAI
        Sound)
        <br />
        {t.prompt} · {t.words} · Lubbli (Iris, Grok)
        <br />
        WAV · mono 24 kHz · {t.credits} ·{' '}
        <a href="https://github.com/glaucia86/lumi/tree/9b2818045c719827beb9345bfa2669cf8b8c36f7">
          Lumi
        </a>
        <br />♫ {t.made} · A Little Hello + Hello Grove (OpenAI Sound) &nbsp; / &nbsp; {t.fx} · Sprout
        (OpenAI Sound)
        <br />
        {t.portrait} · <a href="https://github.com/glaucia86">Glaucia Lemos</a> &nbsp; / &nbsp; 3D ·
        Three.js &nbsp; / &nbsp; Fredoka + Nunito
      </div>
    </details>
  )
}
