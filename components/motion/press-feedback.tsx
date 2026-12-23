"use client"

import { useEffect } from "react"

// Hover and click feedback for every button built with buttonClass (.btn), handled once
// for the whole page. Styles are in globals.css under "Button feedback".
//   --press-x/y where the light sits while hovering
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

    const aim = (el: HTMLElement, x?: number, y?: number) => {
      const r = el.getBoundingClientRect()
      el.style.setProperty("--press-x", `${x === undefined ? r.width / 2 : x - r.left}px`)
      el.style.setProperty("--press-y", `${y === undefined ? r.height / 2 : y - r.top}px`)
    }
    const onMove = (e: PointerEvent) => {
      const el = e.pointerType === "mouse" ? button(e) : null
      if (el) aim(el, e.clientX, e.clientY)
    }
    const onDown = (e: PointerEvent) => {
      const el = button(e)
      if (!el || e.button !== 0) return
      aim(el, e.clientX, e.clientY)
      play(el, "press")
    }
    const onClick = (e: MouseEvent) => {
      const el = button(e)
      if (!el) return
      // Keyboard activation has no pointer, so the light starts in the centre.
      if (e.detail === 0) {
        aim(el)
        play(el, "press")
      }
      play(el, "lock")
    }
    const onEnd = (e: AnimationEvent) => {
      const el = e.target as HTMLElement
      if (e.animationName === "press-light") delete el.dataset.press
      if (e.animationName === "focus-lock") delete el.dataset.lock
    }

    document.addEventListener("pointermove", onMove, { passive: true })
    document.addEventListener("pointerdown", onDown, { passive: true })
    document.addEventListener("click", onClick, { capture: true })
    document.addEventListener("animationend", onEnd)
    return () => {
      document.removeEventListener("pointermove", onMove)
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("click", onClick, { capture: true })
      document.removeEventListener("animationend", onEnd)
    }
  }, [])

  return null
}
