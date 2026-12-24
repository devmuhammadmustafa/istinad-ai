import {
  ArrowUpRight,
  CalendarDays,
  FileSearch,
  ListFilter,
  Scale,
  ShieldCheck,
} from "lucide-react"
import { Artwork, Logo } from "./Artwork"
import type { Hit, Turn } from "./api"

const samples = [
  { Icon: CalendarDays, text: "İlk iş ilində məzuniyyət hüququ nə vaxt yaranır?" },
  { Icon: ShieldCheck, text: "Hansı işçilər attestasiyadan keçirilmir?" },
  { Icon: Scale, text: "Tətilə kim başçılıq edir?" },
]

export function Welcome({ send }: { send: (text: string) => void }) {
  return (
    <section className="welcome">
      <Artwork />
      <h1>Sənədə sual verin</h1>
      <p>Əmək Məcəlləsindən çıxarış üzrə cavab alın və mənbəni yoxlayın.</p>
      <div className="samples">
        {samples.map(({ Icon, text }) => (
          <button key={text} onClick={() => send(text)}>
            <span>
              <Icon size={18} />
            </span>
            {text}
            <ArrowUpRight className="ml-auto shrink-0" size={17} />
          </button>
        ))}
      </div>
    </section>
  )
}

type Props = { turn: Turn; show: (hit: Hit) => void }

export function Message({ turn, show }: Props) {
  const cited: Hit[] = []
  for (const id of turn.sources) {
    const source = turn.results.find((hit) => hit.id === id)
    if (source) cited.push(source)
  }
  return (
    <section className="message">
      <p className="question">{turn.question}</p>
      <div className="assistant">
        <Logo /> İstinad AI
      </div>
      <p className="answer">{turn.answer}</p>
      <div className="citations">
        {cited.map((hit) => (
          <button key={hit.id} onClick={() => show(hit)}>
            <FileSearch size={15} /> Səh. {hit.page} · Parça {hit.id}
          </button>
        ))}
      </div>
      {turn.results.length > 0 && (
        <details>
          <summary>
            <ListFilter size={16} /> Axtarış detalları · {(turn.elapsed_ms / 1000).toFixed(1)}{" "}
            san.
          </summary>
          <p>{turn.query}</p>
          {turn.results.map((hit) => (
            <button key={hit.id} onClick={() => show(hit)}>
              Səh. {hit.page} · Parça {hit.id}
              {hit.score !== undefined && <span>Kosinus oxşarlığı {hit.score.toFixed(3)}</span>}
            </button>
          ))}
        </details>
      )}
    </section>
  )
}
