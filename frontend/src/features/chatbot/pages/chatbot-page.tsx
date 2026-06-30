import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSendChatMessage } from '@/hooks/use-data'
import { PageHeader } from '@/components/common/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { Language } from '@/types'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

const DEMO_RESPONSES: Record<string, string> = {
  default:
    'I can help you with crop health monitoring, irrigation scheduling, weather forecasts, and satellite analytics. What would you like to know?',
  ndvi: 'NDVI (Normalized Difference Vegetation Index) measures plant health. Values above 0.6 indicate healthy vegetation. Your Green Valley Farm currently shows NDVI of 0.72, which is excellent for vegetative stage rice.',
  irrigation:
    'Based on current moisture stress (low) and ET₀ of 5.8mm/day, I recommend irrigating Green Valley Farm with 25,000 liters tomorrow at 6:00 AM for 45 minutes.',
  weather:
    'Current conditions: 32.5°C, 68% humidity, no rainfall. Heavy rain expected Thursday in Ludhiana district — delay irrigation until after the rain event.',
  crop: 'AI classification detected rice with 94% confidence. Growth stage: vegetative. Expected yield: 4.2 tons/ha based on current NDVI trends.',
}

function getDemoResponse(message: string): string {
  const lower = message.toLowerCase()
  if (lower.includes('ndvi') || lower.includes('satellite')) return DEMO_RESPONSES.ndvi
  if (lower.includes('irrigat') || lower.includes('water')) return DEMO_RESPONSES.irrigation
  if (lower.includes('weather') || lower.includes('rain')) return DEMO_RESPONSES.weather
  if (lower.includes('crop') || lower.includes('rice') || lower.includes('wheat')) return DEMO_RESPONSES.crop
  return DEMO_RESPONSES.default
}

export function ChatbotPage() {
  const { i18n } = useTranslation()
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Namaste! I am your AgriPulse AI assistant. I can help in English, Hindi, and Punjabi. Ask me about crop health, irrigation, weather, or satellite data.',
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionId] = useState(() => crypto.randomUUID())
  const sendMessage = useSendChatMessage()
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      let reply: string
      if (import.meta.env.VITE_USE_MOCK !== 'false') {
        await new Promise((r) => setTimeout(r, 1000))
        reply = getDemoResponse(userMessage.content)
      } else {
        const response = await sendMessage.mutateAsync({
          message: userMessage.content,
          session_id: sessionId,
          language: i18n.language as Language,
        })
        reply = response.reply
      }

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: reply,
          timestamp: new Date(),
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: 'Sorry, I encountered an error. Please try again.',
          timestamp: new Date(),
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const suggestions = [
    'What is my current NDVI?',
    'When should I irrigate?',
    'Weather forecast this week',
    'Crop classification results',
  ]

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <PageHeader
        title="AI Assistant"
        description="Multilingual agronomy chatbot — English, Hindi, Punjabi"
      />

      <Card className="flex-1 flex flex-col overflow-hidden">
        <CardContent className="flex-1 flex flex-col p-0">
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4 max-w-3xl mx-auto">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn('flex gap-3', msg.role === 'user' ? 'flex-row-reverse' : '')}
                >
                  <div
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                      msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted',
                    )}
                  >
                    {msg.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                  </div>
                  <div
                    className={cn(
                      'rounded-xl px-4 py-3 max-w-[80%] text-sm',
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted',
                    )}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="rounded-xl px-4 py-3 bg-muted">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                </div>
              )}
              <div ref={scrollRef} />
            </div>
          </ScrollArea>

          {messages.length <= 1 && (
            <div className="px-4 pb-2 flex flex-wrap gap-2 max-w-3xl mx-auto w-full">
              {suggestions.map((s) => (
                <Badge
                  key={s}
                  variant="outline"
                  className="cursor-pointer hover:bg-accent"
                  onClick={() => setInput(s)}
                >
                  {s}
                </Badge>
              ))}
            </div>
          )}

          <form onSubmit={handleSend} className="border-t p-4 flex gap-2 max-w-3xl mx-auto w-full">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about crops, irrigation, weather..."
              disabled={loading}
              className="flex-1"
            />
            <Button type="submit" disabled={loading || !input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
