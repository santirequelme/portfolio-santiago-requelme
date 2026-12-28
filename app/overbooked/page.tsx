import type { Metadata } from "next"
import { Night } from "./_components/night"

export const metadata: Metadata = {
  title: "Overbooked",
  description: "A concept app: an agent finds beds for six overbooked hotel guests, and you approve, correct or undo every step.",
  alternates: { canonical: "/overbooked" },
}

export default function OverbookedPage() {
  return <Night />
}
