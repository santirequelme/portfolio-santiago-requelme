"use client"

import { useEffect } from "react"

// Click feedback for every button built with buttonClass (.btn), handled once
// for the whole page. Styles are in globals.css under "Button feedback".
//   data-press  light spreads from the point of contact
//   data-lock   the focus corners close in, confirming the click
function play(el: HTMLElement, name: "press" | "lock") {
  delete el.dataset[name]
  void el.offsetWidth // restart the animation on quick repeated clicks
  el.dataset[name] = ""
}

export function PressFeedback() {
  useEffect(() => {
    const button = (e: Event) => (e.target as Element | null)?.closest?.<HTMLElement>(".btn") ?? null

    const light = (el: HTMLElement, x?: number, y?: number) => {
      const r = el.getBoundingClientRect()
      el.style.setProperty("--press-x", `${x === undefined ? r.width / 2 : x - r.left}px`)
      el.style.setProperty("--press-y", `${y === undefined ? r.height / 2 : y - r.top}px`)
      play(el, "press")
    }
    const onDown = (e: PointerEvent) => {
      const el = button(e)
      if (el && e.button === 0) light(el, e.clientX, e.clientY)
    }
    const onClick = (e: MouseEvent) => {
      const el = button(e)
      if (!el) return
      // Keyboard activation has no pointer, so the light starts in the centre.
      if (e.detail === 0) light(el)
      play(el, "lock")
    }
    const onEnd = (e: AnimationEvent) => {
      const el = e.target as HTMLElement
      if (e.animationName === "press-light") delete el.dataset.press
      if (e.animationName === "focus-lock") delete el.dataset.lock
    }

    document.addEventListener("pointerdown", onDown, { passive: true })
    document.addEventListener("click", onClick, { capture: true })
    document.addEventListener("animationend", onEnd)
    return () => {
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("click", onClick, { capture: true })
      document.removeEventListener("animationend", onEnd)
    }
  }, [])

  return null
}
