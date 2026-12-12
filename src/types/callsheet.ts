export interface ShootDetails {
  productionName: string
  shootDate: string
  location: string
  generalCallTime: string
  productionNotes: string
}

export interface Scene {
  id: string
  sceneNumber: string
  description: string
  shootingTime: string
}

export interface CastMember {
  id: string
  actorName: string
  characterName: string
  callTime: string
}

export interface CallSheet {
  version: number
  shootDetails: ShootDetails
  scenes: Scene[]
  cast: CastMember[]
  updatedAt: string
}
