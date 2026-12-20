import type { CollectionEntry } from "astro:content"
import { createEffect, createSignal, For, Show, on } from "solid-js"
import Fuse from "fuse.js"
import { animate, stagger } from "animejs"
import ArrowCard from "@components/ArrowCard"

type Entry = CollectionEntry<"blog"> | CollectionEntry<"projects"> | CollectionEntry<"books">

type Props = {
  data: Entry[]
}

export default function Search({ data }: Props) {
  const [query, setQuery] = createSignal("")
  const [results, setResults] = createSignal<Entry[]>([])
  let list: HTMLUListElement | undefined

  const fuse = new Fuse(data, {
    keys: ["slug", "data.title", "data.summary", "data.tags"],
    includeMatches: true,
    minMatchCharLength: 2,
    threshold: 0.4,
  })

  createEffect(() => {
    setResults(query().length < 2 ? [] : fuse.search(query()).map((r) => r.item))
  })

  createEffect(
    on(results, () =>
      queueMicrotask(() => {
        if (!list) return
        animate(list.children, { opacity: [0, 1], y: [24, 0], duration: 800, delay: stagger(60), ease: "outExpo" })
      }),
    ),
  )

  return (
    <div class="flex flex-col">
      <label class="group relative block border-b border-line/20 focus-within:border-fg transition-colors duration-500">
        <span class="sr-only">Search</span>
        <input
          name="search"
          type="text"
          value={query()}
          onInput={(e) => setQuery(e.currentTarget.value)}
          autocomplete="off"
          spellcheck={false}
          autofocus
          placeholder="Type to search…"
          class="w-full bg-transparent py-6 pr-14 font-serif text-[clamp(2.5rem,6vw,5rem)] leading-none tracking-tight text-fg outline-none placeholder:text-muted/50"
        />
        <svg class="absolute right-1 top-1/2 size-8 -translate-y-1/2 stroke-current text-muted transition-colors group-focus-within:text-accent">
          <use href="/ui.svg#search" />
        </svg>
      </label>

      <div class="label mt-6">
        <Show
          when={query().length >= 2}
          fallback={<span>Search {data.length} essays, books and projects by title, summary or tag.</span>}
        >
          <span>
            {String(results().length).padStart(2, "0")} results for “{query()}”
          </span>
        </Show>
      </div>

      <ul ref={list} class="mt-10 border-b border-line/15" classList={{ "border-b-0": results().length === 0 }}>
        <For each={results()}>
          {(result, i) => (
            <li>
              <ArrowCard entry={result} index={i()} pill={true} />
            </li>
          )}
        </For>
      </ul>
    </div>
  )
}
