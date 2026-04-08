'use server'

import { incrementVote } from '../lib/vote-store'

export async function voteForTrend(trendId: string, currentVotes: number) {
  if (!trendId) {
    return { ok: false, msg: 'missing id' }
  }

  if (typeof currentVotes !== 'number' || isNaN(currentVotes)) {
    currentVotes = 0
  }

  try {
    await new Promise(r => setTimeout(r, 80))

    const updated = incrementVote(trendId, currentVotes)

    return {
      ok: true,
      votes: updated,
    }

  } catch(err) {
    console.error('vote failed:', err)
    return {
      ok: false,
      msg: 'something went wrong, try again'
    }
  }
}
