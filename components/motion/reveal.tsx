"use client"

import { Fragment, useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react"
import { cn } from "@/lib/utils"

// Reveal system. Styles live in globals.css under "Focus reveals"; this file
// only marks where each element is, through data-state:
//   (none)  not reached yet      in    revealed
//   past    scrolled off the top back  returned from past
// One observer serves the whole page and nothing re-renders.

let observer: IntersectionObserver | null = null

function onIntersect(entries: IntersectionObserverEntry[]) {
  for (const { target, isIntersecting, boundingClientRect, rootBounds } of entries) {
    const el = target as HTMLElement
    const state = el.dataset.state
    if (isIntersecting) el.dataset.state = state === "past" ? "back" : (state ?? "in")
    else if (boundingClientRect.bottom <= (rootBounds?.top ?? 0) + 1) el.dataset.state = "exit" in el.dataset ? "past" : "in"

    // Elements that don't defocus on the way out are done after one reveal.
    if (el.dataset.state && !("exit" in el.dataset)) observer?.unobserve(el)
  }
}

function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    // Tells the inline script in app/layout.tsx that reveals are running.
    document.documentElement.dataset.reveals = "on"
    observer ??= new IntersectionObserver(onIntersect, { rootMargin: "-13% 0px -10% 0px" })
    observer.observe(el)
    return () => observer?.unobserve(el)
  }, [])
  return ref
}

interface RevealProps {
  children: ReactNode
  as?: ElementType
  /**
   * focus: blur to sharp, for text and small groups.
   * plate: rises without blur, for cards and panels.
   * aperture: opens from the centre like a lens, for images.
   */
  variant?: "focus" | "plate" | "aperture"
  /** Position in a staggered group. */
  index?: number
  /** Gently defocus when it scrolls off the top. */
  exit?: boolean
  className?: string
  style?: CSSProperties
}

export function Reveal({ children, as: Tag = "div", variant = "focus", index = 0, exit, className, style }: RevealProps) {
  const ref = useReveal<HTMLElement>()
  return (
    <Tag
      ref={ref}
      data-reveal={variant}
      data-exit={exit ? "" : undefined}
      className={className}
      style={{ "--i": index, ...style } as CSSProperties}
    >
      {children}
    </Tag>
  )
}

/** A heading whose words pull into focus one after another. */
export function FocusText({
  text,
  as: Tag = "h2",
  id,
  exit = true,
  className,
}: {
  text: string
  as?: ElementType
  id?: string
  exit?: boolean
  className?: string
}) {
  const ref = useReveal<HTMLElement>()
  return (
    <Tag ref={ref} id={id} data-reveal="words" data-exit={exit ? "" : undefined} className={cn(className)}>
      {text.split(" ").map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          {i > 0 && " "}
          <span className="reveal-word" style={{ "--i": i } as CSSProperties}>
            {word}
          </span>
        </Fragment>
      ))}
    </Tag>
  )
}
