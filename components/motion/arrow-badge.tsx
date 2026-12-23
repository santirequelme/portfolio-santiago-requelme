import { ArrowUpRight } from "lucide-react"

/** Corner arrow of a clickable card. When the card (.hover-host) is hovered it
 *  fills, and the arrow leaves through the corner while the next one arrives. */
export function ArrowBadge() {
  return (
    <span aria-hidden="true" className="arrow-badge">
      <ArrowUpRight className="h-4 w-4" />
      <ArrowUpRight className="h-4 w-4" />
    </span>
  )
}
