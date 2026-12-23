// Motion language: things come into focus. One set of timings for CSS (the
// --motion-* variables in globals.css) and Framer Motion (below).

export const EASE_FOCUS = [0.25, 0.6, 0.3, 1] as const

/** Swap a piece of content in place: the old one defocuses, the new one resolves. */
export const focusSwap = {
  initial: { opacity: 0, filter: "blur(8px)" },
  animate: { opacity: 1, filter: "blur(0px)" },
  exit: { opacity: 0, filter: "blur(6px)" },
  transition: { duration: 0.3, ease: EASE_FOCUS },
}
