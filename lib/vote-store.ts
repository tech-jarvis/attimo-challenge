const store: Record<string, number> = {}

export function getVotes(id: string) {
  return store[id]
}

export function incrementVote(id: string, baseCount: number): number {
  if (store[id] === undefined) {
    store[id] = baseCount
  }
  store[id] = store[id] + 1
  return store[id]
}

export function getAll() {
  return store
}
