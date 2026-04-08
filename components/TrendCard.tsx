'use client'

import { useState } from 'react'
import { voteForTrend } from '../actions/voteAction'

type Trend = {
  id: string
  topic: string
  votes: number
  category: string
  isNew?: boolean
}

type Props = {
  trend: Trend
  rank: number
}

const catColors: { [key: string]: string } = {
  Technology: 'bg-blue-900 text-blue-300',
  Environment: 'bg-green-900 text-green-300',
  Sports: 'bg-orange-900 text-orange-300',
  Science: 'bg-purple-900 text-purple-300',
  Finance: 'bg-yellow-900 text-yellow-300',
  Politics: 'bg-red-900 text-red-300',
  Entertainment: 'bg-pink-900 text-pink-300',
  Lifestyle: 'bg-teal-900 text-teal-300',
  Health: 'bg-emerald-900 text-emerald-300',
  Transport: 'bg-sky-900 text-sky-300',
  Society: 'bg-indigo-900 text-indigo-300',
}

function fmtVotes(n: number): string {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K'
  return String(n)
}

export default function TrendCard({ trend, rank }: Props) {
  const [voteCount, setVoteCount] = useState(trend.votes)
  const [voted, setVoted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  async function handleVote() {
    if (voted || loading) return

    setErr(null)

    const prev = voteCount
    setVoteCount(c => c + 1)
    setVoted(true)
    setLoading(true)

    try {
      const res = await voteForTrend(trend.id, trend.votes)

      if (!res.ok) {
        setVoteCount(prev)
        setVoted(false)
        setErr(res.msg || 'failed to vote')
      } else if (res.votes != null) {
        setVoteCount(res.votes)
      }
    } catch {
      setVoteCount(prev)
      setVoted(false)
      setErr('Network error')
    } finally {
      setLoading(false)
    }
  }

  const pillColor = catColors[trend.category] ?? 'bg-gray-800 text-gray-400'

  const cardBg = trend.isNew
    ? 'border-blue-600 bg-blue-950/20'
    : 'border-gray-800 bg-gray-900 hover:border-gray-700'

  return (
    <li
      className={`flex items-center gap-4 p-4 rounded-xl border transition-colors ${cardBg}`}
      aria-label={`${trend.topic}, ${fmtVotes(voteCount)} votes`}
    >
      <span className="w-7 text-center text-gray-500 font-bold text-lg flex-shrink-0">
        {rank}
      </span>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-white truncate">{trend.topic}</span>
          {trend.isNew && (
            <span className="text-xs bg-blue-600 text-white px-1.5 py-0.5 rounded font-medium flex-shrink-0">
              new
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-1">
          <span className={`text-xs px-2 py-0.5 rounded-full ${pillColor}`}>
            {trend.category}
          </span>
          <span
            className="text-sm text-gray-400"
            aria-live="polite"
            aria-atomic="true"
          >
            {fmtVotes(voteCount)} votes
          </span>
        </div>
        {err && (
          <p className="text-xs text-red-400 mt-1" role="alert">{err}</p>
        )}
      </div>

      <button
        onClick={handleVote}
        disabled={voted || loading}
        aria-pressed={voted}
        aria-label={`vote for ${trend.topic}`}
        className={`
          flex-shrink-0 flex items-center gap-1 px-3 py-2 rounded-lg text-sm
          border transition-all
          ${voted
            ? 'bg-green-900/40 border-green-700 text-green-400 cursor-default'
            : 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700 hover:text-white'
          }
          disabled:opacity-60
        `}
      >
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 15l7-7 7 7" />
        </svg>
        {loading ? '...' : voted ? 'Voted' : 'Vote'}
      </button>
    </li>
  )
}
