"use client"

import { useEffect, useState, type ReactNode } from "react"
import Link from "next/link"
import { KeyRound } from "lucide-react"
import { ThemeToggle } from "@/app/design-system/_components/theme-toggle"

// Aura's root plus the app's top bar. The theme is shared with /design-system.
export function Frame({ links, action, children }: { links?: ReactNode; action?: ReactNode; children: ReactNode }) {
  const [theme, setTheme] = useState<"light" | "dark">("light")
  useEffect(() => {
    if (localStorage.getItem("ds-theme") === "dark") setTheme("dark")
  }, [])
  const toggle = () => {
    const next = theme === "light" ? "dark" : "light"
    localStorage.setItem("ds-theme", next)
    setTheme(next)
  }

  return (
    <div className="ds-root ob" data-theme={theme} lang="en">
      <header className="ob-bar">
        <Link href="/overbooked" className="ds-brand ob-mark">
          <span className="ds-brand__mark" aria-hidden="true">
            <KeyRound size={18} />
          </span>
          <span className="ds-brand__name">Overbooked</span>
        </Link>
        <nav aria-label="Overbooked" className="ob-bar-links">
          {links}
          <Link href="/" className="ob-link">Portfolio</Link>
        </nav>
        <div className="ob-bar-tools">
          <ThemeToggle checked={theme === "dark"} onChange={toggle} />
          {action}
        </div>
      </header>
      {children}
    </div>
  )
}
