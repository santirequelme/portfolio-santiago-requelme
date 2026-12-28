import { GUESTS, TO_MOVE, guestById, hotelById, placeName, type HotelId, type Place } from "./data"
import { DEFAULT_RULES, describeChanges, solve, type Plan, type Rules, type Situation, type WayOut } from "./engine"

export interface LogEntry {
  id: number
  by: "You" | "Agent"
  text: string
}

/** The part of the night a person can take back. A hotel going quiet is not. */
interface Undoable {
  rules: Rules
  locks: Record<string, Place>
  held: Record<string, HotelId>
}

export interface State extends Undoable {
  down: HotelId[]
  /** Approved, waiting for the hotel to answer. */
  asking: string[]
  /** Latest thing the agent has to say. */
  message: { text: string; tone: "calm" | "alert" }
  log: LogEntry[]
  past: { label: string; before: Undoable }[]
  sent: boolean
}

export type Action =
  | { type: "approve"; guests: string[] }
  | { type: "answer" }
  | { type: "place"; guest: string; place: Place }
  | { type: "rules"; rules: Partial<Rules>; label: string }
  | { type: "wayOut"; way: WayOut }
  | { type: "undo" }
  | { type: "send" }
  | { type: "restart" }

export const situation = (s: State): Situation => ({ rules: s.rules, locks: s.locks, held: s.held, down: s.down })

export const currentPlan = (s: State): Plan | null => solve(situation(s))


export function initialState(): State {
  return {
    rules: DEFAULT_RULES,
    locks: {},
    held: {},
    down: [],
    asking: [],
    message: { text: `I have a bed for all ${TO_MOVE}. Nothing is booked and no guest has been told. Check my reasoning, then approve.`, tone: "calm" },
    log: [{ id: 1, by: "Agent", text: `Proposed a plan for ${TO_MOVE} guests` }],
    past: [],
    sent: false,
  }
}

const list = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`)
const write = (s: State, by: LogEntry["by"], text: string): State => ({ ...s, log: [...s.log, { id: s.log.length + 1, by, text }] })
const keep = (s: State, label: string): State => ({ ...s, past: [...s.past, { label, before: { rules: s.rules, locks: s.locks, held: s.held } }] })

/** Say what a change did to the plan. */
function replan(before: Plan | null, s: State, lead = "", tone: State["message"]["tone"] = "calm"): State {
  const after = currentPlan(s)
  if (!after) return { ...write(s, "Agent", "Could not find a plan within the rules"), message: { text: `${lead}No plan fits these rules. I won't bend one without asking you.`, tone: "alert" } }
  if (!before) return { ...write(s, "Agent", "Found a plan again"), message: { text: `That works. The plan now costs €${after.cost}.`, tone: "calm" } }
  const changes = describeChanges(before, after)
  if (!changes.length) return { ...s, message: { text: `${lead}The plan stays the same: €${after.cost}.`, tone: "calm" } }
  const text = `New plan, €${after.cost}: ${list(changes)}.`
  return { ...write(s, "Agent", `Replanned: ${list(changes)}`), message: { text: lead + text, tone } }
}

/** People on the same trip are approved and answered together. */
function withGroup(id: string, plan: Plan, s: State) {
  const g = guestById(id)
  if (!g.group || !s.rules.groupsTogether) return [id]
  return GUESTS.filter((o) => o.group === g.group && plan.places[o.id] === plan.places[id]).map((o) => o.id)
}

export function reduce(s: State, a: Action): State {
  if (a.type === "restart") return initialState()
  if (s.sent) return s
  // While a hotel is being asked, only its answer moves things on.
  if (s.asking.length && a.type !== "answer") return s
  const plan = currentPlan(s)

  switch (a.type) {
    case "approve": {
      if (!plan) return s
      const guests = [...new Set(a.guests.flatMap((id) => withGroup(id, plan, s)))].filter((id) => !s.held[id] && plan.places[id] !== "here")
      if (!guests.length) return s
      const names = list(guests.map((id) => guestById(id).name))
      const next = write(keep(s, `approving ${names}`), "You", `Approved ${names}`)
      return { ...next, asking: guests, message: { text: "Asking the hotels to hold the rooms.", tone: "calm" } }
    }

    case "answer": {
      if (!plan || !s.asking.length) return s
      const answered = withGroup(s.asking[0], plan, s).filter((id) => s.asking.includes(id))
      const hotel = plan.places[answered[0]] as HotelId
      const names = list(answered.map((id) => guestById(id).name))

      // Scripted once per night: after the first room is held, a hotel goes quiet.
      if (!s.down.length && Object.keys(s.held).length > 0) {
        const lost = s.asking.filter((id) => plan.places[id] === hotel)
        const next = write({ ...s, down: [hotel], asking: s.asking.filter((id) => !lost.includes(id)) }, "Agent", `${placeName(hotel)} stopped answering`)
        return replan(plan, next, `${placeName(hotel)} isn't answering, so I took it off the plan. No guest was told anything. `, "alert")
      }

      const asking = s.asking.filter((id) => !answered.includes(id))
      const held = { ...s.held, ...Object.fromEntries(answered.map((id) => [id, hotel])) }
      const left = TO_MOVE - Object.keys(held).length
      const next = write({ ...s, asking, held }, "Agent", `${placeName(hotel)} is holding a room for ${names}`)
      return {
        ...next,
        message: {
          text: left ? `${placeName(hotel)} is holding a room for ${names}. ${left} to go.` : "Every room is held. Read the messages if you like, then send them. That is the only step you can't undo.",
          tone: "calm",
        },
      }
    }

    case "place": {
      if (s.held[a.guest]) return s
      const g = guestById(a.guest)
      const next = write({ ...keep(s, `your choice for ${g.name}`), locks: { ...s.locks, [a.guest]: a.place } }, "You", a.place === "here" ? `Kept ${g.name} here` : `Chose ${hotelById(a.place).name} for ${g.name}`)
      return replan(plan, next)
    }

    case "rules":
      return replan(plan, write({ ...keep(s, "the rule change"), rules: { ...s.rules, ...a.rules } }, "You", a.label))

    case "wayOut":
      return replan(null, {
        ...write(keep(s, "the rule change"), "You", a.way.label),
        rules: { ...s.rules, ...a.way.rules },
        locks: a.way.clearLocks ? {} : s.locks,
        message: s.message,
      })

    case "undo": {
      const last = s.past.at(-1)
      if (!last) return s
      const next = write({ ...s, ...last.before, past: s.past.slice(0, -1) }, "You", `Undid ${last.label}`)
      const released = Object.keys(s.held).filter((id) => !last.before.held[id]).length
      return replan(plan, next, released ? `${released === 1 ? "One room" : `${released} rooms`} released, and no guest was told. ` : "")
    }

    case "send":
      if (Object.keys(s.held).length < TO_MOVE) return s
      return { ...write(s, "You", `Sent ${TO_MOVE} messages`), sent: true, message: { text: "Messages sent. Everyone has a bed tonight.", tone: "calm" } }
  }
}
