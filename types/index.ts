export type Trend = {
  id: string
  topic: string
  votes: number
  category: string
  isNew?: boolean
}

export type SSEPayload =
  | { type: 'connected' }
  | { trend: Trend }
