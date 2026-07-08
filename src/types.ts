export interface Vector2 {
  x: number
  y: number
}

export interface Body {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
}

export enum GameState {
  Title = 'title',
  HowToPlay = 'howToPlay',
  Playing = 'playing',
  Paused = 'paused',
  GameOver = 'gameOver',
}

export type RockSize = 'large' | 'medium' | 'small'

export enum GameMode {
  Standard = 'standard',
  Warhead = 'warhead',
}
