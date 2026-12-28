// The "agent": an exhaustive search with pruning, not a language model. Given
// the rules and what is already settled, it finds the plan with the lowest
// combined cost and disruption, or says which rule stands in the way.

import { GUESTS, HOTELS, ROOMS_LEFT, guestById, hotelById, placeName, type Guest, type Hotel, type HotelId, type Place } from "./data"

export interface Rules {
  budget: number
  maxMinutes: number
  familiesStay: boolean
  goldStay: boolean
  groupsTogether: boolean
  /** Moves up to this cost, with nothing delicate about them, can be approved in bulk. */
  lowRiskLimit: number
}

export const DEFAULT_RULES: Rules = {
  budget: 1300,
  maxMinutes: 25,
  familiesStay: true,
  goldStay: false,
  groupsTogether: true,
  lowRiskLimit: 200,
}

export interface Situation {
  rules: Rules
  /** Choices made by hand; the plan is rebuilt around them. */
  locks: Record<string, Place>
  /** Rooms already held. These no longer move. */
  held: Record<string, HotelId>
  /** Hotels that stopped answering. */
  down: HotelId[]
}

export interface Plan {
  places: Record<string, Place>
  cost: number
  /** Complete plans that were compared. */
  compared: number
}

export const GOODWILL = { none: 50, Silver: 70, Gold: 90 } as const

export function costOf(g: Guest, h: Hotel) {
  const goodwill = GOODWILL[g.tier ?? "none"]
  // Longer stays get a ride back: their room here is free again tomorrow.
  const taxi = h.taxi * (g.nights > 1 ? 2 : 1)
  return { room: h.price, taxi, goodwill, total: h.price + taxi + goodwill }
}

/** How unwelcome a move is, in euros, so it can be weighed against its cost. */
export function disruptionOf(g: Guest, h: Hotel) {
  return (
    (g.kids ? 120 : 0) +
    (g.stepFree ? 90 : 0) +
    (g.occasion ? 60 : 0) +
    (g.tier === "Gold" ? 50 : g.tier === "Silver" ? 30 : 0) +
    Math.min(g.nights - 1, 3) * 25 +
    h.minutes * (g.earlyFlight ? 3 : 1.5)
  )
}

/** Why a move needs a person's own look, or null when it is routine. */
export function sensitivity(g: Guest, h: Hotel, rules: Rules): string | null {
  if (g.kids) return "Travelling with children"
  if (g.stepFree) return "Needs step-free access"
  if (g.occasion) return "Celebrating an anniversary"
  if (g.tier === "Gold") return "Gold member"
  if (costOf(g, h).total > rules.lowRiskLimit) return `Costs more than €${rules.lowRiskLimit}`
  return null
}

/** Why this guest can't go to this hotel, or null if they can. */
export function blocker(g: Guest, h: Hotel, s: Situation): string | null {
  if (s.down.includes(h.id)) return "Not answering"
  if (g.adults + g.kids > h.sleeps) return "No room big enough"
  if (g.stepFree && !h.stepFree) return "No step-free access"
  if (h.minutes > s.rules.maxMinutes) return `Further than ${s.rules.maxMinutes} minutes`
  if (g.kids && s.rules.familiesStay) return "Your rule keeps families here"
  if (g.tier === "Gold" && s.rules.goldStay) return "Your rule keeps Gold members here"
  return null
}

type Goal = "best" | "cheapest"

function search(s: Situation, goal: Goal, ignoreBudget = false): Plan | null {
  // Settled guests first, then the ones with fewest options: dead ends show up early.
  const options = GUESTS.map((g) => {
    const held = s.held[g.id]
    if (held) return { g, places: [held] as Place[] }
    let places: Place[] = ["here", ...HOTELS.filter((h) => !blocker(g, h, s)).map((h) => h.id)]
    const lock = s.locks[g.id]
    if (lock) places = places.filter((p) => p === lock)
    return { g, places }
  }).sort((a, b) => a.places.length - b.places.length)

  const steps = options.map(({ g, places }) => ({
    g,
    moves: places
      .map((place) => {
        if (place === "here") return { place, cost: 0, score: 0 }
        const h = hotelById(place)
        const cost = costOf(g, h).total
        return { place, cost, score: goal === "best" ? cost + disruptionOf(g, h) : cost }
      })
      .sort((a, b) => a.score - b.score),
  }))

  // Best case for the guests still to place once the free rooms here are used up.
  const cheapest = steps.map(({ moves }) => Math.min(...moves.filter((m) => m.place !== "here").map((m) => m.score), Infinity))
  const floor = (from: number, stays: number) => {
    const rest = cheapest.slice(from).sort((a, b) => a - b)
    return rest.slice(0, Math.max(0, rest.length - stays)).reduce((sum, n) => sum + n, 0)
  }
  const floors = steps.map((_, i) => Array.from({ length: ROOMS_LEFT + 1 }, (_, stays) => floor(i, stays)))

  const free: Record<string, number> = { here: ROOMS_LEFT }
  for (const h of HOTELS) free[h.id] = h.free
  const places: Record<string, Place> = {}
  let best: { places: Record<string, Place>; cost: number; score: number } | null = null
  let compared = 0

  const walk = (i: number, cost: number, score: number) => {
    if (!ignoreBudget && cost > s.rules.budget) return
    if (i === steps.length) {
      compared++
      if (!best || score < best.score) best = { places: { ...places }, cost, score }
      return
    }
    if (best && score + floors[i][free.here] >= best.score) return
    const { g, moves } = steps[i]
    for (const m of moves) {
      if (free[m.place] === 0) continue
      if (g.group && s.rules.groupsTogether) {
        const mate = GUESTS.find((o) => o.group === g.group && o.id !== g.id && places[o.id])
        if (mate && places[mate.id] !== m.place) continue
      }
      free[m.place]--
      places[g.id] = m.place
      walk(i + 1, cost + m.cost, score + m.score)
      delete places[g.id]
      free[m.place]++
    }
  }
  walk(0, 0, 0)

  const found = best as { places: Record<string, Place>; cost: number } | null
  return found && { places: found.places, cost: found.cost, compared }
}

const cache = new Map<string, Plan | null>()

export function solve(s: Situation): Plan | null {
  // lowRiskLimit changes who has to approve, never the plan itself.
  const key = JSON.stringify([{ ...s.rules, lowRiskLimit: 0 }, Object.entries(s.locks).sort(), Object.entries(s.held).sort(), [...s.down].sort()])
  if (!cache.has(key)) {
    if (cache.size > 400) cache.clear()
    cache.set(key, search(s, "best"))
  }
  return cache.get(key)!
}

export interface WayOut {
  label: string
  rules?: Partial<Rules>
  clearLocks?: true
  cost: number
}

/** When no plan fits: every single change that would make one possible. */
export function waysOut(s: Situation): WayOut[] {
  const out: WayOut[] = []
  const attempt = (label: string, change: Pick<WayOut, "rules" | "clearLocks">) => {
    const plan = solve({ ...s, rules: { ...s.rules, ...change.rules }, locks: change.clearLocks ? {} : s.locks })
    if (plan) out.push({ label, ...change, cost: plan.cost })
  }
  const cheapest = search(s, "cheapest", true)
  if (cheapest && cheapest.cost > s.rules.budget) {
    const budget = Math.ceil(cheapest.cost / 50) * 50
    attempt(`Raise the budget to €${budget}`, { rules: { budget } })
  }
  const further = Math.max(...HOTELS.map((h) => h.minutes))
  if (s.rules.maxMinutes < further) attempt("Allow hotels up to 25 minutes away", { rules: { maxMinutes: 25 } })
  if (s.rules.goldStay) attempt("Let Gold members move", { rules: { goldStay: false } })
  if (s.rules.groupsTogether) attempt("Let groups split up", { rules: { groupsTogether: false } })
  if (s.rules.familiesStay) attempt("Let families move", { rules: { familiesStay: false } })
  if (Object.keys(s.locks).length) attempt("Drop the choices you made by hand", { clearLocks: true })
  return out
}

/** What changes between two plans, as short sentences. */
export function describeChanges(before: Plan | null, after: Plan | null): string[] {
  if (!before || !after) return []
  return GUESTS.filter((g) => before.places[g.id] !== after.places[g.id]).map((g) => {
    const to = after.places[g.id]
    return to === "here" ? `${g.name} now ${g.name.includes(" and ") ? "stay" : "stays"} here` : `${g.name} to ${placeName(to)}`
  })
}

export interface Alternative {
  place: Place
  blocked: string | null
  /** Difference in the cost of the whole plan. */
  delta: number
  sideEffects: string[]
}

/** Every other place for one guest, and what choosing it does to the rest of the plan. */
export function alternatives(guestId: string, s: Situation, plan: Plan): Alternative[] {
  const g = guestById(guestId)
  const current = plan.places[guestId]
  return (["here", ...HOTELS.map((h) => h.id)] as Place[])
    .filter((p) => p !== current)
    .map((place) => {
      const direct = place === "here" ? null : blocker(g, hotelById(place), s)
      if (direct) return { place, blocked: direct, delta: 0, sideEffects: [] }
      const next = solve({ ...s, locks: { ...s.locks, [guestId]: place } })
      if (!next) return { place, blocked: "No plan fits your rules this way", delta: 0, sideEffects: [] }
      const others = { ...next, places: { ...next.places, [guestId]: current } }
      return { place, blocked: null, delta: next.cost - plan.cost, sideEffects: describeChanges(plan, others) }
    })
}

/** The facts behind a move, most relevant first. */
export function reasons(g: Guest, h: Hotel, s: Situation): string[] {
  const out: string[] = []
  if (s.locks[g.id] === h.id) out.push("You chose this hotel")
  if (g.nights === 1) out.push("Stays one night, so there is no moving back tomorrow")
  else out.push(`Room here again from tomorrow, for the other ${g.nights - 1 === 1 ? "night" : `${g.nights - 1} nights`}`)
  if (g.group && s.rules.groupsTogether) {
    const mate = GUESTS.find((o) => o.group === g.group && o.id !== g.id)
    if (mate) out.push(`Kept with ${mate.name}, same trip`)
  }
  if (g.stepFree) out.push(`${h.name} has step-free access`)
  if (g.earlyFlight) out.push(`Flies early, so ${h.minutes} minutes away matters more`)
  const open = HOTELS.filter((o) => !blocker(g, o, s))
  if (open.length > 1 && open.every((o) => h.minutes <= o.minutes)) out.push("Closest hotel that suits them")
  else if (open.length > 1 && open.every((o) => costOf(g, h).total <= costOf(g, o).total)) out.push("Cheapest hotel that suits them")
  else if (open.length === 1) out.push("Only hotel that suits them")
  return out
}
