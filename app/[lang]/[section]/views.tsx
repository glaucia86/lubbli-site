'use client'

import dynamic from 'next/dynamic'

// Every section shares one route. Splitting them keeps each page to its own code, so the games
// don't carry the measurement that only pages for adults may use.
export const Activity = dynamic(() => import('./activity').then((m) => m.Activity))
export const Campaign = dynamic(() => import('../../../components/campaign').then((m) => m.Campaign))
export const Cancel = dynamic(() => import('../../../components/cancel').then((m) => m.Cancel))
export const World = dynamic(() => import('../../../components/world').then((m) => m.World))
