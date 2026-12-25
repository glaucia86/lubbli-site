import type { Copy } from '../content'
export function Credits({ t }: { t: Copy }) {
  return (
    <details>
      <summary>{t.credits}</summary>
      <div className="credits">
        <a href="https://commons.wikimedia.org/wiki/File:En-us-jump.ogg">Jump</a> · TreeMama &nbsp; /
        &nbsp; <a href="https://commons.wikimedia.org/wiki/File:En-us-dance.ogg">Dance</a> +{' '}
        <a href="https://commons.wikimedia.org/wiki/File:En-us-spin.ogg">Spin</a> · Dvortygirl ·{' '}
        <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>
        <br />
        {t.stop2} · OpenAI Sound
        <br />
        <a href="https://commons.wikimedia.org/wiki/File:En-uk-hello.ogg">Hello</a> · Association
        Shtooka, Judith Franck ·{' '}
        <a href="https://creativecommons.org/licenses/by/3.0/us/">CC BY 3.0 US</a>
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
