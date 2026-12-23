"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

export interface NavItem {
  name: string
  href: string
}

// Which nav entry matches where the visitor is: the section crossing the upper
// middle of the home page, or the current page everywhere else.
export function useActiveNav(items: NavItem[]) {
  const pathname = usePathname()
  const [section, setSection] = useState<string | null>(null)

  useEffect(() => {
    setSection(null)
    if (pathname !== "/") return
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) =>
          setSection((current) => (e.isIntersecting ? e.target.id : current === e.target.id ? null : current)),
        ),
      { rootMargin: "-40% 0px -55% 0px" },
    )
    ;["projectList", "about"].forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [pathname])

  if (pathname === "/") return items.findIndex((i) => section !== null && i.href === `/#${section}`)
  if (pathname.startsWith("/work/")) return items.findIndex((i) => i.href === "/#projectList")
  return items.findIndex((i) => i.href === pathname)
}

/** Slides a marker under the item at `index`; it fades in place when there is none. */
function useSlidingMarker(index: number, items: NavItem[], listRef: React.RefObject<HTMLElement | null>) {
  const ref = useRef<HTMLSpanElement>(null)
  const names = items.map((i) => i.name).join()

  useEffect(() => {
    const marker = ref.current
    const target = listRef.current?.querySelectorAll<HTMLElement>("a")[index]
    if (!marker) return
    if (!target) {
      delete marker.dataset.on
      return
    }
    const place = () => {
      marker.style.transform = `translateX(${target.offsetLeft}px)`
      marker.style.width = `${target.offsetWidth}px`
    }
    // Coming from nowhere: appear in position instead of flying across the bar.
    if (!("on" in marker.dataset)) {
      marker.style.transitionProperty = "opacity, filter"
      place()
      void marker.offsetWidth
      marker.style.transitionProperty = ""
      marker.dataset.on = ""
    }
    // Text widths change with the language and when fonts load.
    const ro = new ResizeObserver(place)
    ro.observe(target)
    return () => ro.disconnect()
  }, [index, names, listRef])

  return ref
}

export function NavItems({ navItems }: { navItems: NavItem[] }) {
  const listRef = useRef<HTMLElement>(null)
  const [hovered, setHovered] = useState(-1)
  const active = useActiveNav(navItems)
  const pathname = usePathname()
  const hoverRef = useSlidingMarker(hovered, navItems, listRef)
  const activeRef = useSlidingMarker(active, navItems, listRef)

  return (
    <nav
      ref={listRef}
      className="nav-items relative flex flex-shrink-0 items-center gap-1"
      onMouseLeave={() => setHovered(-1)}
    >
      <span ref={hoverRef} aria-hidden="true" className="nav-marker inset-y-0 rounded-control bg-foreground/[0.06]" />
      <span ref={activeRef} aria-hidden="true" className="nav-marker bottom-0.5 h-0.5 px-4">
        <span className="block h-full rounded-full bg-[image:var(--gradient-brand)]" />
      </span>
      {navItems.map((item, index) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={index === active ? (pathname === item.href ? "page" : "location") : undefined}
          onMouseEnter={() => setHovered(index)}
          onFocus={() => setHovered(index)}
          onBlur={() => setHovered(-1)}
          className="relative flex rounded-control px-4 py-2 text-sm text-muted-foreground transition-[color,opacity] duration-300 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-[current]:text-foreground"
        >
          {item.name}
        </Link>
      ))}
    </nav>
  )
}
