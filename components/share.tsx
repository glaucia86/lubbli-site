import { useState } from 'react'
import type { Locale } from '../content'
import { Icon } from './art'
import { launchCopy } from './launch-copy'

// Opens the phone's own share sheet. Browsers without one copy the link, or show it.
export function Share({ locale, path, text }: { locale: Locale; path: string; text: string }) {
  const t = launchCopy[locale]
  const [copied, setCopied] = useState(false)
  const [link, setLink] = useState('')
  async function send() {
    const url = new URL(path, location.href).href
    try {
      if (navigator.share) return await navigator.share({ title: 'Lubbli', text, url })
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      setLink(url)
    }
  }
  return (
    <div className="share">
      <button type="button" onClick={send}>
        <Icon name={copied ? 'check' : 'send'} />
        <span aria-live="polite">{copied ? t.copied : t.share}</span>
      </button>
      {link && (
        <p role="status">
          {t.copyLink} <a href={link}>{link}</a>
        </p>
      )}
    </div>
  )
}
