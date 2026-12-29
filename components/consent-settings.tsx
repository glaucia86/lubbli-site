'use client'

import dynamic from 'next/dynamic'

// Loaded on its own, so the measurement code stays out of the bundle the games share.
export const ConsentSettings = dynamic(() => import('./consent').then((m) => m.ConsentSettings))
