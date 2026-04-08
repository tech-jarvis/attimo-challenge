import { NextRequest } from 'next/server'

var topics = [
  { topic: '#NeuralInterface', category: 'Technology' },
  { topic: '#SolarStorm2026', category: 'Science' },
  { topic: '#DigitalNomadLife', category: 'Lifestyle' },
  { topic: '#BioHacking', category: 'Health' },
  { topic: '#ElectricAviation', category: 'Transport' },
  { topic: '#MetaElection', category: 'Politics' },
  { topic: '#DeepSeaMining', category: 'Environment' },
  { topic: '#RobotRights', category: 'Society' },
  { topic: '#FusionEnergy', category: 'Science' },
  { topic: '#NeuroGaming', category: 'Entertainment' },
  { topic: '#AgriTech', category: 'Technology' },
  { topic: '#SpaceDebris', category: 'Science' },
]

function makeId() {
  return 'trend_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
}

function randBetween(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export async function GET(req: NextRequest) {
  var intervalRef: ReturnType<typeof setInterval> | null = null

  const stream = new ReadableStream({
    start(controller) {
      const enc = new TextEncoder()

      controller.enqueue(enc.encode(`data: ${JSON.stringify({ type: 'connected' })}\n\n`))

      intervalRef = setInterval(() => {
        const pick = topics[Math.floor(Math.random() * topics.length)]

        const t = {
          id: makeId(),
          topic: pick.topic,
          votes: randBetween(5000, 50000),
          category: pick.category,
        }

        try {
          controller.enqueue(enc.encode(`data: ${JSON.stringify({ trend: t })}\n\n`))
        } catch (e) {
          if (intervalRef) clearInterval(intervalRef)
          intervalRef = null
        }
      }, 5000)
    },

    cancel() {
      if (intervalRef !== null) {
        clearInterval(intervalRef)
        intervalRef = null
      }
    }
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    }
  })
}
