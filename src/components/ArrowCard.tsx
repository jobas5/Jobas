import { formatDate } from "@lib/utils"
import type { CollectionEntry } from "astro:content"

type Props = {
  entry: CollectionEntry<"blog"> | CollectionEntry<"projects"> | CollectionEntry<"books">
  index?: number
  pill?: boolean
}

const KIND: Record<string, string> = { blog: "Essay", projects: "Project", books: "Book" }

/** Editorial list row: index · title + summary · tags · date + arrow */
export default function ArrowCard({ entry, index, pill }: Props) {
  return (
    <a
      href={`/${entry.collection}/${entry.slug}`}
      data-cursor="Read"
      class="entry-row group"
    >
      <div class="grid grid-cols-12 items-start gap-x-4 gap-y-3 px-1 py-7 md:py-9">
        <span class="col-span-2 pt-2 font-mono text-[11px] text-muted md:col-span-1">
          {typeof index === "number" ? String(index + 1).padStart(2, "0") : "—"}
        </span>

        <div class="col-span-10 md:col-span-6">
          <h3 class="entry-title font-serif text-[1.85rem] leading-[1.05] tracking-tight text-fg md:text-[2.6rem]">
            {entry.data.title}
          </h3>
          <p class="mt-3 line-clamp-2 max-w-xl text-[15px] leading-relaxed text-muted">{entry.data.summary}</p>
        </div>

        <ul class="col-span-10 col-start-3 flex flex-wrap content-start gap-1.5 md:col-span-3 md:col-start-auto md:pt-2">
          {pill && <li class="tag border-accent/50 text-accent">{KIND[entry.collection]}</li>}
          {entry.data.tags.map((tag: string) => (
            <li class="tag">{tag}</li>
          ))}
        </ul>

        <div class="col-span-12 flex items-center justify-between gap-4 md:col-span-2 md:flex-col md:items-end md:justify-start md:pt-1.5">
          <span class="label">{formatDate(entry.data.date)}</span>
          <span class="entry-arrow grid size-11 place-items-center rounded-full border border-line/15">
            <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12h14" />
              <path d="m13 6 6 6-6 6" />
            </svg>
          </span>
        </div>
      </div>
    </a>
  )
}
