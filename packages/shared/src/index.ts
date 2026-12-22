// Shapes sent by the API and read by both front ends. Types only, no runtime code.
export interface Skill {
  id: number
  name: string
}

export interface Video {
  id: number
  skillId: number
  title: string
  description: string
  src: string // empty for a YouTube video
  youtubeId: string | null
}

export interface Content {
  skills: Skill[]
  videos: Video[]
}

export interface AdminContent extends Content {
  maxUploadMb: number
}
