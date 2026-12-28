import { useEffect, useEffectEvent, useRef } from 'react'

// Every game opens out of the button that was tapped. Native back and the in-game back button
// return to that same map stop or CTA.
export function useGameDialog(onClose: () => void) {
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<Element | null>(null)
  const closing = useRef(false)
  const leave = useEffectEvent(onClose)
  function exit() {
    if (closing.current) return
    closing.current = true
    if (history.state?.lubbliGame) history.back()
    else onClose()
  }
  useEffect(() => {
    const stage = dialog.current!
    const from = (opener.current ??= document.activeElement)
    stage.showModal()
    if (from instanceof HTMLElement && from !== document.body) {
      const box = stage.getBoundingClientRect()
      const at = from.getBoundingClientRect()
      stage.style.setProperty(
        '--open-from',
        `${at.x + at.width / 2 - box.x}px ${at.y + at.height / 2 - box.y}px`,
      )
    }
    if (!history.state?.lubbliGame) history.pushState({ lubbliGame: true }, '')
    const back = () => leave()
    window.addEventListener('popstate', back)
    return () => {
      window.removeEventListener('popstate', back)
      stage.close()
      // Returning to a URL with a fragment can clear focus just after popstate.
      if (from instanceof HTMLElement) {
        requestAnimationFrame(() => {
          if (from.isConnected && document.activeElement === document.body)
            from.focus({ preventScroll: true })
        })
      }
    }
  }, [])
  return { dialog, opener, exit }
}
