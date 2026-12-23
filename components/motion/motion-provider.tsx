"use client"

import type { ReactNode } from "react"
import { MotionConfig } from "framer-motion"

// Makes every Framer Motion animation follow the visitor's reduced-motion setting.
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
