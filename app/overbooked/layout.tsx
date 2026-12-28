import type { ReactNode } from "react"
import { Schibsted_Grotesk } from "next/font/google"
import "./overbooked.css"

// Its own product, so its own typeface. Loaded only under /overbooked.
const schibsted = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-ob" })

export default function OverbookedLayout({ children }: { children: ReactNode }) {
  return <div className={schibsted.variable}>{children}</div>
}
