export type DocumentInfo = {
  title: string
  pages: string[]
  chunks: number
  provider: string
  model: string
  embedding: string
}

export type Hit = { id: number; page: number; text: string; score?: number }

export type Turn = {
  question: string
  answer: string
  action: string
  query: string
  elapsed_ms: number
  sources: number[]
  results: Hit[]
}

export type Conversation = { id: number; turns: Turn[] }

export async function ask(question: string, turns: Turn[]): Promise<Turn> {
  const history = []
  for (const turn of turns.slice(-20)) {
    history.push({ question: turn.question, answer: turn.answer.slice(0, 4000) })
  }
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, history }),
  })
  if (!response.ok) {
    throw new Error("Sorğunu tamamlamaq olmadı. Modeli və bağlantını yoxlayın.")
  }
  const result = await response.json()
  result.question = question
  return result
}
