import { useEffect, useRef } from "react"
import { ChevronLeft, ChevronRight, ExternalLink, FileText, X } from "lucide-react"
import type { DocumentInfo, Hit } from "./api"
import { Button } from "./Button"

type Props = {
  doc: DocumentInfo
  page: number
  selected?: Hit
  go: (page: number) => void
  close: () => void
}

export function Source({ doc, page, selected, go, close }: Props) {
  const scroll = useRef<HTMLDivElement>(null)
  const mark = useRef<HTMLElement>(null)
  const text = doc.pages[page - 1]
  let start = -1
  if (selected) start = text.indexOf(selected.text)
  useEffect(() => {
    if (scroll.current) scroll.current.scrollTop = 0
    mark.current?.scrollIntoView({ block: "center" })
  }, [page, selected])

  return (
    <aside className="source">
      <header>
        <span className="flex items-center gap-2">
          <FileText size={18} /> Mənbə sənəd
        </span>
        <Button size="icon" variant="ghost" aria-label="Sənədi bağla" onClick={close}>
          <X size={18} />
        </Button>
      </header>
      <div className="doc-name">
        <span className="pdf">PDF</span>
        <div className="grow">
          <strong>{doc.title}</strong>
          <small>
            {doc.pages.length} səhifə · {doc.chunks} parça
          </small>
        </div>
        <a
          href={"/api/document/pdf#page=" + page}
          target="_blank"
          rel="noreferrer"
          aria-label="PDF-i aç"
          title="PDF-i aç"
        >
          <ExternalLink size={17} />
        </a>
      </div>
      <div className="reader" ref={scroll}>
        <article>
          <div className="folio">SƏHİFƏ {page}</div>
          {selected && start >= 0 ? (
            <>
              {text.slice(0, start)}
              <mark ref={mark}>{selected.text}</mark>
              {text.slice(start + selected.text.length)}
            </>
          ) : (
            text
          )}
        </article>
      </div>
      <footer>
        <Button
          size="icon"
          variant="outline"
          disabled={page === 1}
          onClick={() => go(page - 1)}
          aria-label="Əvvəlki səhifə"
        >
          <ChevronLeft size={17} />
        </Button>
        <span>
          {page} / {doc.pages.length}
        </span>
        <Button
          size="icon"
          variant="outline"
          disabled={page === doc.pages.length}
          onClick={() => go(page + 1)}
          aria-label="Sonrakı səhifə"
        >
          <ChevronRight size={17} />
        </Button>
      </footer>
    </aside>
  )
}
