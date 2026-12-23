"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"
import { ECOSYSTEM, TECHS, relatedTo, type Tech } from "@/lib/ecosystem"
import { FocusText, Reveal } from "@/components/motion/reveal"
import { cn } from "@/lib/utils"
import { SectionMarker } from "./annotations"

// The technology field works like a camera. Scrolling moves an autofocus
// reticle from group to group; pointing at, tapping or tabbing to a technology
// racks focus: it and what it works with stay sharp, the rest falls back.
export function Ecosystem() {
  const { language, t } = useLanguage()
  const fieldRef = useRef<HTMLDivElement>(null)
  const reticleRef = useRef<HTMLDivElement>(null)
  const [activeId, setActiveId] = useState(ECOSYSTEM[0].items[0].id)
  // True while the visitor is choosing; false while scroll is driving.
  const [racked, setRacked] = useState(false)

  const active = TECHS.find((x) => x.id === activeId)!
  const near = relatedTo(activeId)
  const group = ECOSYSTEM.find((g) => g.items.includes(active))!
  const nameOf = (x: Tech) => (typeof x.name === "string" ? x.name : x.name[language])

  // Scroll: the group crossing the middle of the screen takes focus.
  useEffect(() => {
    const field = fieldRef.current
    if (!field) return
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting)
        // Never steal focus from someone moving through the field by keyboard.
        if (!hit || field.querySelector("button:focus-visible")) return
        const next = ECOSYSTEM.find((g) => g.id === (hit.target as HTMLElement).dataset.group)
        if (next) {
          setActiveId(next.items[0].id)
          setRacked(false)
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    )
    field.querySelectorAll("[data-group]").forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  // Reticle: travel to the active item a little wide, then tighten onto it.
  useEffect(() => {
    const field = fieldRef.current
    const reticle = reticleRef.current
    const target = field?.querySelector<HTMLElement>(`[data-tech="${activeId}"]`)
    if (!field || !reticle || !target) return

    const place = () => {
      let x = 0
      let y = 0
      for (let el: HTMLElement | null = target; el && el !== field; el = el.offsetParent as HTMLElement | null) {
        x += el.offsetLeft
        y += el.offsetTop
      }
      reticle.style.setProperty("--x", `${x}px`)
      reticle.style.setProperty("--y", `${y}px`)
      reticle.style.setProperty("--w", `${target.offsetWidth}px`)
      reticle.style.setProperty("--h", `${target.offsetHeight}px`)
    }
    reticle.style.setProperty("--pad", "12px")
    const lock = setTimeout(() => reticle.style.setProperty("--pad", "3px"), 260)
    const ro = new ResizeObserver(place)
    ro.observe(field)
    ro.observe(target)
    return () => {
      clearTimeout(lock)
      ro.disconnect()
    }
  }, [activeId, language])

  const rack = (id: string) => {
    setActiveId(id)
    setRacked(true)
  }

  return (
    <section id="stack" aria-labelledby="stack-title">
      <SectionMarker index="02" label={t("about.coreStrength")} meta={`${TECHS.length} skills`} />
      <div className="mb-16 mt-12 grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] md:items-end md:gap-12">
        <FocusText id="stack-title" text={t("stack.title")} className="font-display text-4xl font-bold leading-[1.1] md:text-5xl" />
        <Reveal as="p" index={2} exit className="text-base leading-relaxed text-muted-foreground md:text-lg">
          {t("stack.intro")}
        </Reveal>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-14">
        <div
          ref={fieldRef}
          data-racked={racked || undefined}
          onPointerLeave={(e) => e.pointerType === "mouse" && setRacked(false)}
          className="eco-field relative"
        >
          {ECOSYSTEM.map((g) => (
            <div
              key={g.id}
              data-group={g.id}
              className="grid gap-5 border-t border-border py-9 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-8 md:py-12"
            >
              <Reveal>
                <h3 className="font-sans text-sm font-semibold text-foreground">{g.title[language]}</h3>
                <p className="mt-1 text-sm leading-snug text-muted-foreground">{g.body[language]}</p>
              </Reveal>
              <ul className="-ml-2 flex flex-wrap items-baseline gap-x-7 gap-y-3 md:gap-x-9 md:gap-y-5">
                {g.items.map((x, i) => (
                  <Reveal
                    as="li"
                    key={x.id}
                    index={i + 1}
                    className="relative"
                    style={{ "--depth": x.depth } as CSSProperties}
                  >
                    <button
                      type="button"
                      data-tech={x.id}
                      data-plane={x.id === activeId ? "self" : near.includes(x.id) ? "near" : "far"}
                      aria-pressed={x.id === activeId}
                      onPointerMove={(e) => {
                        // Ignore the synthetic moves browsers send while the page scrolls under a still cursor.
                        if (e.pointerType === "mouse" && (e.movementX || e.movementY)) rack(x.id)
                      }}
                      onFocus={(e) => e.currentTarget.matches(":focus-visible") && rack(x.id)}
                      onClick={() => {
                        if (racked && x.id === activeId && !window.matchMedia("(hover: hover)").matches) setRacked(false)
                        else rack(x.id)
                      }}
                      className={cn(
                        "eco-item min-h-11 px-2 text-left font-display leading-tight focus-visible:outline-none",
                        x.lead ? "text-3xl md:text-[2.5rem]" : "text-xl md:text-[1.625rem]",
                      )}
                    >
                      {nameOf(x)}
                      <span className="sr-only">. {x.note[language]}</span>
                    </button>
                  </Reveal>
                ))}
              </ul>
            </div>
          ))}

          {/* Autofocus reticle: four corners that travel together */}
          <div ref={reticleRef} aria-hidden="true" className="eco-reticle print:hidden">
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>

        {/* Readout: follows on the side, or along the bottom edge on small screens */}
        <div className="sticky bottom-3 z-20 self-end lg:bottom-auto lg:top-32 lg:self-start print:hidden">
          <Reveal variant="plate" className="rounded-card border border-border bg-card p-5 shadow-[0_16px_40px_-24px_rgb(0_0_0/0.35)] lg:min-h-[21rem] lg:p-6 lg:shadow-none">
            <div key={`${activeId}-${language}`} className="refocus min-h-[8.5rem]">
              <p className="hidden text-sm text-muted-foreground lg:block">{group.title[language]}</p>
              <p className="font-display text-xl leading-tight text-foreground lg:mt-2 lg:text-2xl">{nameOf(active)}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground lg:mt-3">{active.note[language]}</p>
              <div className="mt-5 hidden lg:block">
                <p className="text-sm font-semibold text-foreground">{t("stack.worksWith")}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {near.map((id) => nameOf(TECHS.find((x) => x.id === id)!)).join(", ")}
                </p>
              </div>
              {active.seen && (
                <Link
                  href={active.seen.href}
                  className="group mt-3 inline-flex items-center gap-1 rounded text-sm font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:mt-5"
                >
                  <span className="sr-only">{t("stack.seenIn")} </span>
                  {active.seen.label[language]}
                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </Link>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
