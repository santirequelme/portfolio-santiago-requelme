import assert from "node:assert/strict"
import { test } from "node:test"
import { GUESTS, HOTELS, ROOMS_LEFT, TO_MOVE, hotelById, type HotelId, type Place } from "../lib/overbooked/data"
import { currentPlan, initialState, reduce } from "../lib/overbooked/state"
import { DEFAULT_RULES, alternatives, blocker, costOf, disruptionOf, solve, waysOut, type Plan, type Situation } from "../lib/overbooked/engine"

const base: Situation = { rules: DEFAULT_RULES, locks: {}, held: {}, down: [] }
const withRules = (rules: Partial<Situation["rules"]>): Situation => ({ ...base, rules: { ...DEFAULT_RULES, ...rules } })

function assertValid(s: Situation) {
  const plan: Plan | null = solve(s)
  assert.ok(plan)
  const at = (p: string) => GUESTS.filter((g) => plan.places[g.id] === p)
  assert.equal(at("here").length, ROOMS_LEFT)
  for (const h of HOTELS) assert.ok(at(h.id).length <= h.free, `${h.name} is over capacity`)
  let cost = 0
  for (const g of GUESTS) {
    const p: Place = plan.places[g.id]
    if (p === "here") continue
    cost += costOf(g, hotelById(p)).total
    if (!s.held[g.id]) assert.equal(blocker(g, hotelById(p), s), null)
  }
  assert.equal(cost, plan.cost)
  assert.ok(cost <= s.rules.budget)
  if (s.rules.groupsTogether) assert.equal(plan.places.cho, plan.places.kowalski)
  return plan
}

test("the opening plan moves exactly the overbooked guests within the rules", () => {
  const plan = assertValid(base)
  assert.equal(Object.values(plan.places).filter((p) => p !== "here").length, TO_MOVE)
  assert.equal(plan.places.okafor, "here")
  assert.equal(plan.places.rossi, "here")
})

test("every single-rule change gives a valid plan or a way out that works", () => {
  for (const rules of [{ goldStay: true }, { familiesStay: false }, { groupsTogether: false }, { maxMinutes: 15 }, { maxMinutes: 10 }, { budget: 1000 }, { budget: 900 }, { budget: 1100, goldStay: true }]) {
    const s = withRules(rules)
    if (solve(s)) assertValid(s)
    else {
      const exits = waysOut(s)
      assert.ok(exits.length, `no way out for ${JSON.stringify(rules)}`)
      for (const w of exits) assertValid({ ...s, rules: { ...s.rules, ...w.rules }, locks: w.clearLocks ? {} : s.locks })
    }
  }
})

test("a hotel that stops answering is replaced, and rooms already held stay held", () => {
  const first = solve(base)!
  for (const h of HOTELS) {
    const held = Object.entries(first.places).find(([, p]) => p === h.id)
    const s: Situation = { ...base, down: [h.id], held: held ? { [held[0]]: h.id as HotelId } : {} }
    const plan: Plan | null = solve(s)
    if (plan) for (const [id, p] of Object.entries(plan.places)) assert.ok(p !== h.id || id === held?.[0])
    else assert.ok(waysOut(s).length)
  }
})

test("a choice made by hand is respected and priced honestly", () => {
  const plan = solve(base)!
  const moved = GUESTS.find((g) => plan.places[g.id] !== "here")!
  for (const a of alternatives(moved.id, base, plan)) {
    if (a.blocked) continue
    const next = assertValid({ ...base, locks: { [moved.id]: a.place } })
    assert.equal(next.places[moved.id], a.place)
    assert.equal(next.cost - plan.cost, a.delta)
  }
})

test("the search matches brute force", () => {
  // Same problem without pruning, on a tighter version so it finishes quickly.
  const s: Situation = { ...withRules({ goldStay: true }), locks: { lindqvist: "here" } }
  const { places } = solve(s)!
  let best = Infinity
  const free: Record<string, number> = Object.fromEntries(HOTELS.map((h) => [h.id, h.free]))
  const movers = GUESTS.filter((g) => !g.kids && g.tier !== "Gold" && g.id !== "lindqvist")
  assert.equal(movers.length, TO_MOVE)
  const cost = (i: number, sum: number, at: Record<string, string>) => {
    if (i === movers.length) {
      if (at.cho === at.kowalski && sum < best) best = sum
      return
    }
    for (const h of HOTELS) {
      if (!free[h.id] || blocker(movers[i], h, s)) continue
      free[h.id]--
      cost(i + 1, sum + score(movers[i].id, h.id), { ...at, [movers[i].id]: h.id })
      free[h.id]++
    }
  }
  cost(0, 0, {})
  assert.equal(movers.reduce((sum, g) => sum + score(g.id, places[g.id] as HotelId), 0), best)
})

function score(guest: string, hotel: HotelId) {
  const g = GUESTS.find((x) => x.id === guest)!
  return costOf(g, hotelById(hotel)).total + disruptionOf(g, hotelById(hotel))
}

test("a full night: approve, lose a hotel, undo, recover and send", () => {
  let s = initialState()
  const settle = () => {
    for (let i = 0; s.asking.length && i < 20; i++) s = reduce(s, { type: "answer" })
    assert.equal(s.asking.length, 0)
  }
  const waiting = () => Object.entries(currentPlan(s)!.places).filter(([id, p]) => p !== "here" && !s.held[id]).map(([id]) => id)
  assert.equal(reduce(s, { type: "send" }).sent, false)

  s = reduce(s, { type: "approve", guests: waiting() })
  settle()
  assert.equal(s.down.length, 1)
  const heldBefore = Object.keys(s.held).length
  assert.ok(heldBefore > 0 && heldBefore < TO_MOVE)

  s = reduce(s, { type: "undo" })
  assert.equal(Object.keys(s.held).length, 0)
  assert.equal(s.down.length, 1, "undo can't bring a silent hotel back")

  s = reduce(s, { type: "approve", guests: waiting() })
  settle()
  assert.equal(Object.keys(s.held).length, TO_MOVE)
  s = reduce(s, { type: "send" })
  assert.equal(s.sent, true)
  assert.equal(reduce(s, { type: "undo" }), s)
})

test("rules that leave no plan can always be taken back", () => {
  const first = initialState()
  const stuck = reduce(first, { type: "rules", rules: { maxMinutes: 10 }, label: "x" })
  assert.equal(currentPlan(stuck), null)
  assert.deepEqual(currentPlan(reduce(stuck, { type: "undo" }))?.places, currentPlan(first)?.places)
})
