'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import TrendCard from './TrendCard'

type Trend = {
  id: string
  topic: string
  votes: number
  category: string
  isNew?: boolean
}

type Props = {
  initialTrends: Trend[]
}

const LIST_MAX = 20
const BACKOFF_BASE = 1000
const BACKOFF_MAX = 30000

export default function TrendsDashboard({ initialTrends }: Props) {
  const [trends, setTrends] = useState<Trend[]>(initialTrends)
  const [status, setStatus] = useState<'idle' | 'connecting' | 'live' | 'dropped' | 'dead'>('idle')
  const [announceMsg, setAnnounceMsg] = useState('')

  const esRef = useRef<EventSource | null>(null)
  const retryCountRef = useRef(0)
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const connect = useCallback(() => {
    if (esRef.current) {
      esRef.current.close()
      esRef.current = null
    }

    setStatus('connecting')

    const es = new EventSource('/api/trends')
    esRef.current = es

    es.onopen = () => {
      setStatus('live')
      retryCountRef.current = 0
    }

    es.onmessage = (e) => {
      let parsed: any

      try {
        parsed = JSON.parse(e.data)
      } catch {
        return
      }

      if (parsed.type === 'connected') return

      if (parsed.trend) {
        const incoming: Trend = parsed.trend

        setTrends(prev => {
          const exists = prev.find(t => t.id === incoming.id)
          if (exists) {
            return prev.map(t => t.id === incoming.id ? { ...t, votes: incoming.votes } : t)
          }

          const withFlag = { ...incoming, isNew: true }
          const next = [withFlag, ...prev].sort((a, b) => b.votes - a.votes)
          return next.slice(0, LIST_MAX)
        })

        setAnnounceMsg(`New trend: ${incoming.topic}`)
      }
    }

    es.onerror = () => {
      es.close()
      esRef.current = null
      setStatus('dropped')

      if (retryCountRef.current >= 10) {
        setStatus('dead')
        return
      }

      const delay = Math.min(BACKOFF_BASE * Math.pow(2, retryCountRef.current), BACKOFF_MAX)
      retryCountRef.current++

      retryTimerRef.current = setTimeout(() => connect(), delay)
    }
  }, [])

  useEffect(() => {
    connect()

    return () => {
      esRef.current?.close()
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current)
    }
  }, [connect])

  useEffect(() => {
    if (trends.some(t => t.isNew)) {
      const t = setTimeout(() => {
        setTrends(prev => prev.map(t => ({ ...t, isNew: false })))
      }, 4000)
      return () => clearTimeout(t)
    }
  }, [trends])

  function handleRetry() {
    retryCountRef.current = 0
    connect()
  }

  const statusLabel = {
    idle: 'Starting...',
    connecting: 'Connecting...',
    live: '● Live',
    dropped: 'Reconnecting...',
    dead: '✕ Disconnected',
  }[status]

  const statusColor = {
    idle: 'text-gray-400',
    connecting: 'text-yellow-400',
    live: 'text-green-400',
    dropped: 'text-orange-400',
    dead: 'text-red-400',
  }[status]

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-5">
        <span className={`text-sm font-medium ${statusColor}`}>
          {statusLabel}
        </span>
        <div className="flex items-center gap-3">
          {status === 'dead' && (
            <button
              onClick={handleRetry}
              className="text-xs px-3 py-1.5 rounded bg-gray-800 border border-gray-700 text-gray-300 hover:bg-gray-700"
            >
              Try again
            </button>
          )}
          <span className="text-xs text-gray-600">{trends.length} topics</span>
        </div>
      </div>

      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {announceMsg}
      </div>

      {status === 'dead' && (
        <div role="alert" className="mb-4 p-3 rounded-lg bg-red-950 border border-red-800 text-red-400 text-sm">
          Lost connection to live stream. Data may be out of date.
        </div>
      )}

      {trends.length === 0 ? (
        <p className="text-gray-500 text-center py-16">No trends loaded yet...</p>
      ) : (
        <ol role="feed" aria-label="Trending topics" className="space-y-3">
          {trends.map((trend, i) => (
            <TrendCard
              key={trend.id}
              trend={trend}
              rank={i + 1}
            />
          ))}
        </ol>
      )}

      <p className="text-center text-xs text-gray-700 mt-6">
        updates every 5s · showing top {LIST_MAX}
      </p>
    </div>
  )
}
