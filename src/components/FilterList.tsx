import type { CollectionEntry } from "astro:content"
import { createMemo, createSignal, createEffect, For, Show, on } from "solid-js"
import { animate, stagger } from "animejs"
import ArrowCard from "@components/ArrowCard"
import { cn } from "@lib/utils"

type Entry = CollectionEntry<"blog"> | CollectionEntry<"projects"> | CollectionEntry<"books">

type Props = {
  tags: string[]
  data: Entry[]
  noun: string
}

/** Tag-filterable editorial list, shared by Blog, Books and Projects. */
export default function FilterList({ data, tags, noun }: Props) {
  const [filter, setFilter] = createSignal(new Set<string>())
  let list: HTMLUListElement | undefined

  const items = createMemo(() =>
    data.filter((entry) =>
      Array.from(filter()).every((value) =>
        entry.data.tags.some((tag: string) => tag.toLowerCase() === value.toLowerCase()),
      ),
    ),
  )

  const toggleTag = (tag: string) =>
    setFilter((prev) => {
      const next = new Set(prev)
      next.has(tag) ? next.delete(tag) : next.add(tag)
      return next
    })

  // Re-animate rows whenever the filter changes (skip first render: the page reveal handles it)
  createEffect(
    on(
      items,
      () => {
        queueMicrotask(() => {
          if (!list) return
          animate(list.children, {
            opacity: [0, 1],
            y: [28, 0],
            duration: 900,
            delay: stagger(70),
            ease: "outExpo",
          })
        })
      },
      { defer: true },
    ),
  )

  const pressChip = (el: HTMLElement) =>
    animate(el, { scale: [0.9, 1], duration: 600, ease: "outElastic(1, .5)" })

  return (
    <div>
      <div class="flex flex-col gap-5 pb-8 md:flex-row md:items-center md:justify-between">
        <div class="flex flex-wrap gap-2">
          <button
            onClick={(e) => {
              setFilter(new Set<string>())
              pressChip(e.currentTarget)
            }}
            class={cn(
              "h-9 rounded-full border px-4 text-[13px] transition-colors duration-300",
              filter().size === 0 ? "border-fg bg-fg text-bg" : "border-line/15 text-muted hover:border-line/40 hover:text-fg",
            )}
          >
            All
          </button>
          <For each={tags}>
            {(tag) => (
              <button
                onClick={(e) => {
                  toggleTag(tag)
                  pressChip(e.currentTarget)
                }}
                aria-pressed={filter().has(tag)}
                class={cn(
                  "h-9 rounded-full border px-4 text-[13px] transition-colors duration-300",
                  filter().has(tag)
                    ? "border-accent bg-accent text-bg"
                    : "border-line/15 text-muted hover:border-line/40 hover:text-fg",
                )}
              >
                {tag}
              </button>
            )}
          </For>
        </div>
        <div class="label shrink-0">
          Showing {String(items().length).padStart(2, "0")} / {String(data.length).padStart(2, "0")} {noun}
        </div>
      </div>

      <ul ref={list} class="border-b border-line/15">
        <For each={items()}>
          {(entry, i) => (
            <li>
              <ArrowCard entry={entry} index={i()} />
            </li>
          )}
        </For>
      </ul>
      <Show when={items().length === 0}>
        <p class="py-16 text-center font-serif text-3xl text-muted">Nothing matches those tags — yet.</p>
      </Show>
    </div>
  )
}
