import type { CallSheet } from '@/types/callsheet'
import { createId, getTodayISODate } from '@/lib/formatting'
import { sortCastMembers, sortScenes } from '@/lib/sorting'
import { CALLSHEET_SCHEMA_VERSION } from '@/lib/validation'

/** Creates a blank call sheet with sensible defaults when starting fresh. */
export function createBlankCallSheet(): CallSheet {
  return {
    version: CALLSHEET_SCHEMA_VERSION,
    shootDetails: {
      productionName: '',
      shootDate: getTodayISODate(),
      location: '',
      generalCallTime: '07:00',
      productionNotes: '',
    },
    scenes: [],
    cast: [],
    updatedAt: new Date().toISOString(),
  }
}

/** Creates an authentic, understated sample shoot for first-time exploration. */
export function createSampleCallSheet(): CallSheet {
  const scenes = sortScenes([
    {
      id: createId('scn'),
      sceneNumber: '4',
      description: 'INT. FERRY TERMINAL WAITING HALL — DAY — Nora buys a one-way ticket',
      shootingTime: '07:30',
    },
    {
      id: createId('scn'),
      sceneNumber: '7A',
      description: 'EXT. PIER 27 APRON — MORNING — Sam intercepts Nora before boarding',
      shootingTime: '09:45',
    },
    {
      id: createId('scn'),
      sceneNumber: '12',
      description: 'INT. UPPER DECK CABIN — DAY — Quiet conversation overlooking the bay',
      shootingTime: '13:15',
    },
    {
      id: createId('scn'),
      sceneNumber: '14B',
      description: 'EXT. STERN DECK — LATE AFTERNOON — Nora watches the shoreline recede',
      shootingTime: '15:30',
    },
  ])

  const cast = sortCastMembers([
    {
      id: createId('cast'),
      actorName: 'Claire Sato',
      characterName: 'Nora Halstead',
      callTime: '06:15',
    },
    {
      id: createId('cast'),
      actorName: 'David Okafor',
      characterName: 'Ticket Clerk',
      callTime: '06:45',
    },
    {
      id: createId('cast'),
      actorName: 'Julian Mercer',
      characterName: 'Sam Reid',
      callTime: '08:15',
    },
  ])

  return {
    version: CALLSHEET_SCHEMA_VERSION,
    shootDetails: {
      productionName: 'The Last Ferry — Day 3',
      shootDate: getTodayISODate(),
      location: 'Pier 27 Ferry Terminal, 410 Embarcadero, San Francisco, CA',
      generalCallTime: '06:30',
      productionNotes:
        'Crew parking in Lot B along Ferry Terminal Gate 2.\nHot breakfast available at Base Camp from 06:00.\nClosed set inside upper deck cabin for Scene 12; quiet on decks during sound roll.',
    },
    scenes,
    cast,
    updatedAt: new Date().toISOString(),
  }
}
