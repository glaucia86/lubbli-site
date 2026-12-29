import { useEffect, useState } from 'react'

export type Support = 'checking' | 'quick-look' | 'webxr' | 'none'

export function useARSupport() {
  const [support, setSupport] = useState<Support>('checking')
  // Browsers inside social apps can't open the camera for AR.
  const [inside, setInside] = useState<'android' | 'other' | null>(null)
  useEffect(() => {
    const agent = navigator.userAgent
    if (/Instagram|FBAN|FBAV|musical_ly|BytedanceWebview|TikTok/i.test(agent))
      setInside(/Android/.test(agent) ? 'android' : 'other')
    const apple = document.createElement('a').relList.supports?.('ar')
    const fallback = apple ? 'quick-look' : 'none'
    if (window.isSecureContext && navigator.xr) {
      navigator.xr
        .isSessionSupported('immersive-ar')
        .then((ok) => setSupport(ok ? 'webxr' : fallback))
        .catch(() => setSupport(fallback))
    } else setSupport(fallback)
  }, [])
  return { support, inside }
}
