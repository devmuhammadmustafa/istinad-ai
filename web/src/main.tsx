import { useEffect, useRef, useState } from "react"
import { createRoot } from "react-dom/client"
import {
  ArrowUp,
  BookOpen,
  CircleHelp,
  FileText,
  LoaderCircle,
  MessageSquare,
  PanelLeft,
  PanelRight,
  Plus,
  X,
} from "lucide-react"
import { Dialog } from "radix-ui"
import { ask, type Conversation, type DocumentInfo, type Hit } from "./api"
import { Button } from "./Button"
import { Logo } from "./Artwork"
import { Message, Welcome } from "./Chat"
import { Source } from "./Source"
import "@fontsource-variable/inter"
import "./style.css"

function App() {
  const [doc, setDoc] = useState<DocumentInfo>()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [current, setCurrent] = useState(0)
  const [draft, setDraft] = useState("")
  const [pending, setPending] = useState("")
  const [error, setError] = useState("")
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Hit>()
  const [left, setLeft] = useState(window.innerWidth >= 1100)
  const [right, setRight] = useState(window.innerWidth >= 950)
  const bottom = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const turns = conversations.find((item) => item.id === current)?.turns ?? []

  useEffect(() => {
    fetch("/api/document")
      .then((response) => response.json())
      .then(setDoc)
      .catch(() => setError("Sənəd yüklənmədi. Səhifəni yeniləyin."))
  }, [])

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" })
  }, [current, pending, error])

  function go(number: number) {
    setSelected(undefined)
    setPage(number)
  }

  function show(hit: Hit) {
    setPage(hit.page)
    setSelected(hit)
    setRight(true)
  }

  function switchChat(id: number) {
    setCurrent(id)
    setDraft("")
    setError("")
    go(1)
    if (window.innerWidth < 1100) setLeft(false)
    input.current?.focus()
  }

  async function send(text: string) {
    const question = text.trim()
    if (!question || pending || !doc) return
    setDraft("")
    setError("")
    setPending(question)
    try {
      const turn = await ask(question, turns)
      const id = current || Date.now()
      const updated = { id, turns: [...turns, turn] }
      const others = conversations.filter((item) => item.id !== id)
      setConversations([updated, ...others])
      setCurrent(id)
      const first = turn.results.find((hit) => hit.id === turn.sources[0])
      if (first && right) show(first)
      else setSelected(undefined)
    } catch {
      setError("Cavab alınmadı. Bağlantını yoxlayıb yenidən cəhd edin.")
      setDraft(question)
    } finally {
      setPending("")
    }
  }

  return (
    <div className="workspace">
      {left && (
        <>
          <button
            aria-label="Menyunu bağla"
            className="shade left-shade"
            onClick={() => setLeft(false)}
          />
          <aside className="sidebar">
            <div className="brand">
              <Logo /> İstinad AI
              <Button
                variant="ghost"
                size="icon"
                className="ml-auto menu-close"
                aria-label="Bağla"
                onClick={() => setLeft(false)}
              >
                <X size={17} />
              </Button>
            </div>
            <Button className="new-chat" disabled={!!pending} onClick={() => switchChat(0)}>
              <Plus size={18} /> Yeni söhbət
            </Button>
            <div className="label">Söhbətlər</div>
            <nav>
              {!conversations.length && <p>İlk sualınızdan sonra söhbət burada görünəcək.</p>}
              {conversations.map((item) => (
                <button
                  key={item.id}
                  disabled={!!pending}
                  className={current === item.id ? "active" : ""}
                  onClick={() => switchChat(item.id)}
                >
                  <MessageSquare size={16} />
                  <span className="truncate">{item.turns[0].question}</span>
                </button>
              ))}
            </nav>
            <Dialog.Root>
              <Dialog.Trigger className="info">
                <CircleHelp size={17} /> Necə işləyir?
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="overlay" />
                <Dialog.Content className="dialog">
                  <Dialog.Title>İstinad AI necə işləyir?</Dialog.Title>
                  <Dialog.Description>
                    Bu nümunə yalnız təqdim olunan PDF-ə əsaslanır. Söhbətlər səhifə yenilənənə
                    qədər saxlanılır.
                  </Dialog.Description>
                  <ol>
                    <li>Model sualı söhbətin kontekstinə görə dəqiqləşdirir.</li>
                    <li>
                      Hər iki sorğu ilə pgvector bazasında axtarış aparılır. Ən yaxın 6 parça
                      seçilir.
                    </li>
                    <li>
                      İstinadı açıb cavabı sənəddə yoxlaya bilərsiniz. Oxşarlıq balı cavabın
                      doğruluğunu ölçmür.
                    </li>
                  </ol>
                  <p>
                    {doc?.model} · {doc?.embedding}
                  </p>
                  <Dialog.Close className="absolute right-5 top-5" aria-label="Bağla">
                    <X size={18} />
                  </Dialog.Close>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          </aside>
        </>
      )}
      <main>
        <header>
          <Button
            size="icon"
            variant="ghost"
            aria-label="Söhbətlər"
            onClick={() => setLeft(!left)}
          >
            <PanelLeft size={18} />
          </Button>
          <span className="heading">{left ? "Sənəd söhbəti" : "İstinad AI"}</span>
          {doc && (
            <span className="provider">
              <i />
              {doc.provider === "ollama" ? "Lokal model" : "OpenAI"}
            </span>
          )}
          {!right && (
            <Button
              size="icon"
              variant="ghost"
              aria-label="Sənədi aç"
              onClick={() => setRight(true)}
            >
              <PanelRight size={18} />
            </Button>
          )}
        </header>
        <div className="chat">
          {doc && !turns.length && !pending && <Welcome send={send} />}
          <div className="thread" aria-live="polite">
            {turns.map((turn, index) => (
              <Message key={index} turn={turn} show={show} />
            ))}
            {pending && (
              <>
                <p className="question">{pending}</p>
                <div className="thinking">
                  <LoaderCircle className="animate-spin" size={18} /> Cavab hazırlanır…
                </div>
              </>
            )}
            {error && <p role="alert">{error}</p>}
            <div ref={bottom} />
          </div>
        </div>
        <div className="composer">
          {doc?.provider === "openai" && (
            <p>Sual və sənəd parçaları OpenAI xidmətinə göndərilir.</p>
          )}
          <form
            onSubmit={(event) => {
              event.preventDefault()
              send(draft)
            }}
          >
            <textarea
              ref={input}
              maxLength={800}
              aria-label="Sual"
              placeholder="Sənəd haqqında sualınızı yazın…"
              value={draft}
              disabled={!!pending}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault()
                  send(draft)
                }
              }}
            />
            <div className="flex justify-between items-center gap-2">
              <button type="button" className="file" onClick={() => setRight(true)}>
                <FileText size={15} />
                <span className="truncate">{doc?.title}</span>
              </button>
              <Button
                size="icon"
                type="submit"
                aria-label="Göndər"
                disabled={!draft.trim() || !!pending || !doc}
              >
                <ArrowUp size={19} />
              </Button>
            </div>
          </form>
          <p className="note">
            <BookOpen size={14} /> Cavabı sənəddəki mənbə ilə yoxlayın.
          </p>
        </div>
      </main>
      {doc && right && (
        <>
          <button
            aria-label="Mənbəni bağla"
            className="shade right-shade"
            onClick={() => setRight(false)}
          />
          <Source
            doc={doc}
            page={page}
            selected={selected}
            go={go}
            close={() => setRight(false)}
          />
        </>
      )}
    </div>
  )
}

createRoot(document.getElementById("root")!).render(<App />)
