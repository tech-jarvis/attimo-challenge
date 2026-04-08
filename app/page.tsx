import fs from 'fs'
import path from 'path'
import TrendsDashboard from '../components/TrendsDashboard'
import { getAll } from '../lib/vote-store'

export const revalidate = 30

async function loadTrends() {
  const filePath = path.join(process.cwd(), 'data', 'trends.json')
  const raw = fs.readFileSync(filePath, 'utf-8')
  const data = JSON.parse(raw)

  const voteOverrides = getAll()

  const merged = data.map((item: any) => {
    const override = voteOverrides[item.id]
    if (override !== undefined) {
      return { ...item, votes: override }
    }
    return item
  })

  merged.sort((a: any, b: any) => b.votes - a.votes)

  return merged.slice(0, 10)
}

export default async function Page() {
  let trends = []

  try {
    trends = await loadTrends()
  } catch(e) {
    console.error('failed to load trends.json', e)
  }

  return (
    <main style={{ minHeight: '100vh' }} className="bg-gray-950 text-white">
      <div className="border-b border-gray-800 bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            <h1 className="text-2xl font-bold">Live Pulse Dashboard</h1>
          </div>
          <p className="text-sm text-gray-400 mt-1">real-time trending topics</p>
        </div>
      </div>

      <TrendsDashboard initialTrends={trends} />
    </main>
  )
}
