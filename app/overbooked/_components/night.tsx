"use client"

import { useEffect, useMemo, useReducer, useState } from "react"
import Link from "next/link"
import { LayoutGroup, motion } from "framer-motion"
import { ArrowRight, Check, ChevronDown, Footprints, CarTaxiFront, Lock, RotateCcw, Send, Undo2 } from "lucide-react"
import { Badge, Button, ConfirmDialog, Switch } from "@/app/design-system/_components/ui"
import { Frame } from "./frame"
import { GUESTS, HOTELS, HOTEL_NAME, ROOMS_LEFT, TO_MOVE, guestById, hotelById, placeName, type Guest, type HotelId, type Place } from "@/lib/overbooked/data"
import { alternatives, costOf, reasons, sensitivity, waysOut, type Plan } from "@/lib/overbooked/engine"
import { currentPlan, initialState, reduce, situation, type Action, type State } from "@/lib/overbooked/state"

const EASE = [0.3, 0.7, 0.2, 1] as const
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

type Status = "here" | "routine" | "check" | "asking" | "held"

function statusOf(g: Guest, plan: Plan, s: State): Status {
  const place = plan.places[g.id]
  if (place === "here") return "here"
  if (s.held[g.id]) return "held"
  if (s.asking.includes(g.id)) return "asking"
  return sensitivity(g, hotelById(place), s.rules) ? "check" : "routine"
}

const TONE = { here: "neutral", routine: "accent", asking: "accent", check: "warning", held: "success" } as const

const facts = (g: Guest) =>
  [g.kids ? `${g.adults} adults, ${plural(g.kids, "child", "children")}` : plural(g.adults, "adult"), plural(g.nights, "night"), g.tier && `${g.tier} member`].filter(Boolean).join(" · ")

export function Night() {
  const [state, dispatch] = useReducer(reduce, undefined, initialState)
  const [open, setOpen] = useState<string | null>(null)
  const plan = currentPlan(state)
  const heldCount = Object.keys(state.held).length
  const busy = state.asking.length > 0

  // Hotels take a moment to answer, one at a time.
  useEffect(() => {
    if (!busy) return
    const timer = setTimeout(() => dispatch({ type: "answer" }), 1000)
    return () => clearTimeout(timer)
  }, [busy, state.asking, state.held, state.down])

  const canUndo = state.past.length > 0 && !busy && !state.sent
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === "z" && canUndo) {
        e.preventDefault()
        dispatch({ type: "undo" })
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [canUndo])

  const moving = plan ? GUESTS.filter((g) => plan.places[g.id] !== "here").sort((a, b) => order(a, plan, state) - order(b, plan, state)) : []
  const routine = plan ? moving.filter((g) => statusOf(g, plan, state) === "routine") : []

  return (
    <Frame
      links={
        <>
          <a href="#rules" className="ob-link ob-only-small">Rules</a>
          <Link href="/overbooked/decisions#video" className="ob-link">Video</Link>
          <Link href="/overbooked/decisions" className="ob-link">Design decisions</Link>
        </>
      }
      action={
        <Button variant="secondary" disabled={!canUndo} onClick={() => dispatch({ type: "undo" })}>
          <Undo2 aria-hidden="true" /> Undo
          <span className="sr-only">{state.past.at(-1) ? ` ${state.past.at(-1)!.label}` : ""}</span>
        </Button>
      }
    >
      <main id="main-content" className="ob-main">
        <div className="ob-work">
          <div className="ob-head">
            <h1>{state.sent ? "Everyone has a bed tonight" : heldCount ? `${heldCount} of ${TO_MOVE} rooms held` : `${TO_MOVE} guests need a bed elsewhere`}</h1>
            <p>
              {HOTEL_NAME}, 22:40. {GUESTS.length} guests are still to arrive and {ROOMS_LEFT} rooms are left.
            </p>
          </div>

          <section aria-label="Agent" className="ob-agent" data-tone={state.message.tone}>
            <p role="status">{state.message.text}</p>
            <AgentAction state={state} plan={plan} routine={routine} dispatch={dispatch} />
          </section>

          <Board state={state} plan={plan} open={open} onPick={(id) => setOpen(id)} />

          {plan && (
            <section aria-labelledby="moves-title">
              <div className="ob-title">
                <h2 id="moves-title">Moves</h2>
                <p>
                  €{plan.cost} of €{state.rules.budget}
                </p>
              </div>
              <ul className="ob-moves">
                {moving.map((g) => (
                  <Move key={g.id} guest={g} plan={plan} state={state} open={open === g.id} onToggle={() => setOpen(open === g.id ? null : g.id)} dispatch={dispatch} />
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="ob-side">
          <RulesPanel state={state} dispatch={dispatch} disabled={busy || state.sent} />
          <History state={state} />
          <p className="ob-note">
            A concept by Santiago Requelme. The hotels and guests are invented, and the agent is a planning engine that runs in your browser, not a language model.
          </p>
        </aside>
      </main>
    </Frame>
  )
}

// What needs a person comes first, what is done goes last.
function order(g: Guest, plan: Plan, s: State) {
  return { check: 0, asking: 1, routine: 1, held: 2, here: 3 }[statusOf(g, plan, s)] * 100 + GUESTS.indexOf(g)
}

function AgentAction({ state, plan, routine, dispatch }: { state: State; plan: Plan | null; routine: Guest[]; dispatch: (a: Action) => void }) {
  const [confirming, setConfirming] = useState(false)
  if (state.sent)
    return (
      <div className="ob-actions">
        <Button onClick={() => dispatch({ type: "restart" })}>
          <RotateCcw aria-hidden="true" /> Start the night again
        </Button>
        <Link href="/overbooked/decisions" className="dsx-btn dsx-btn--md dsx-btn--secondary">Read the design decisions</Link>
      </div>
    )
  if (!plan) {
    const ways = waysOut(situation(state))
    return (
      <div>
        <p className="ob-small">{ways.length ? "Any one of these would work:" : "Undo your last change to go back to a plan that works."}</p>
        <div className="ob-actions">
          {ways.map((w) => (
            <Button key={w.label} variant="secondary" onClick={() => dispatch({ type: "wayOut", way: w })}>
              {w.label} <span className="ob-muted">€{w.cost}</span>
            </Button>
          ))}
        </div>
      </div>
    )
  }
  if (Object.keys(state.held).length === TO_MOVE)
    return (
      <div className="ob-actions">
        <Button onClick={() => setConfirming(true)}>
          <Send aria-hidden="true" /> Send {TO_MOVE} messages
        </Button>
        <ConfirmDialog
          open={confirming}
          title={`Send ${TO_MOVE} messages?`}
          message="Guests will know they are changing hotel. This is the only step you can't undo."
          confirmLabel="Send messages"
          cancelLabel="Not yet"
          onCancel={() => setConfirming(false)}
          onConfirm={() => dispatch({ type: "send" })}
        />
      </div>
    )
  if (!routine.length || state.asking.length) return null
  return (
    <div className="ob-actions">
      <Button onClick={() => dispatch({ type: "approve", guests: routine.map((g) => g.id) })}>
        Approve {plural(routine.length, "routine move")}
      </Button>
      <span className="ob-small">The others need your eye first.</span>
    </div>
  )
}

// ─── Key board ───────────────────────────────────────────────────────────────

function Board({ state, plan, open, onPick }: { state: State; plan: Plan | null; open: string | null; onPick: (id: string) => void }) {
  const rows: { place: Place; name: string; detail: string; rooms: number; travel?: "walk" | "taxi" }[] = [
    { place: "here", name: HOTEL_NAME, detail: "Stay here", rooms: ROOMS_LEFT },
    ...HOTELS.map((h) => ({ place: h.id as Place, name: h.name, detail: `${h.minutes} min ${h.travel === "walk" ? "on foot" : "by taxi"}, €${h.price}`, rooms: h.free, travel: h.travel })),
  ]
  const at = (place: Place) => GUESTS.filter((g) => (plan ? plan.places[g.id] === place : state.held[g.id] === place))
  const loose = plan ? [] : GUESTS.filter((g) => !state.held[g.id])

  return (
    <section aria-label="Who sleeps where" className="ob-board">
      <LayoutGroup>
        {loose.length > 0 && (
          <div className="ob-row">
            <div className="ob-row-name">
              <strong>No bed yet</strong>
            </div>
            <ul className="ob-hooks">
              {loose.map((g) => (
                <Key key={g.id} guest={g} status="check" />
              ))}
            </ul>
          </div>
        )}
        {rows.map((r) => {
          const guests = at(r.place)
          const down = r.place !== "here" && state.down.includes(r.place)
          return (
            <div key={r.place} className="ob-row" data-place={r.place} data-down={down || undefined}>
              <div className="ob-row-name">
                <strong>{r.name}</strong>
                <span>
                  {r.travel === "walk" && <Footprints aria-hidden="true" />}
                  {r.travel === "taxi" && <CarTaxiFront aria-hidden="true" />}
                  {down ? "Not answering" : r.detail}
                </span>
              </div>
              <ul className="ob-hooks">
                {guests.map((g) => (
                  <Key key={g.id} guest={g} status={plan ? statusOf(g, plan, state) : "held"} pinned={!!state.locks[g.id]} current={open === g.id} onPick={r.place === "here" ? undefined : () => onPick(g.id)} />
                ))}
                {!down && Array.from({ length: Math.max(0, r.rooms - guests.length) }, (_, i) => <li key={`free-${i}`} className="ob-hook" aria-hidden="true" />)}
                <li className="sr-only">{down ? "No rooms offered" : `${plural(Math.max(0, r.rooms - guests.length), "room")} free`}</li>
              </ul>
            </div>
          )
        })}
      </LayoutGroup>
      <ul className="ob-legend" aria-label="Key colours">
        <li data-status="check">Needs your eye</li>
        <li data-status="routine">Routine</li>
        <li data-status="held">Room held</li>
      </ul>
    </section>
  )
}

const STATUS_TEXT: Record<Status, string> = { here: "stays here", routine: "routine move", check: "needs your eye", asking: "waiting for the hotel", held: "room held" }

function Key({ guest, status, pinned, current, onPick }: { guest: Guest; status: Status; pinned?: boolean; current?: boolean; onPick?: () => void }) {
  const inside = (
    <>
      <span className="ob-key-hole" aria-hidden="true" />
      {guest.short}
      {status === "held" && <Check aria-hidden="true" />}
      {pinned && status !== "held" && <Lock aria-hidden="true" />}
      <span className="sr-only">
        , {STATUS_TEXT[status]}
        {pinned ? ", chosen by you" : ""}
      </span>
    </>
  )
  return (
    <motion.li layout="position" layoutId={`key-${guest.id}`} transition={{ duration: 0.55, ease: EASE }} className="ob-key-slot">
      {onPick ? (
        <button
          type="button"
          className="ob-key"
          data-status={status}
          data-current={current || undefined}
          onClick={() => {
            onPick()
            requestAnimationFrame(() => document.getElementById(`move-${guest.id}`)?.focus())
          }}
        >
          {inside}
        </button>
      ) : (
        <span className="ob-key" data-status={status}>
          {inside}
        </span>
      )}
    </motion.li>
  )
}

// ─── Moves ───────────────────────────────────────────────────────────────────

function Move({ guest: g, plan, state, open, onToggle, dispatch }: { guest: Guest; plan: Plan; state: State; open: boolean; onToggle: () => void; dispatch: (a: Action) => void }) {
  const hotel = hotelById(plan.places[g.id] as HotelId)
  const status = statusOf(g, plan, state)
  const why = sensitivity(g, hotel, state.rules)
  const cost = costOf(g, hotel)
  const approve = () => dispatch({ type: "approve", guests: [g.id] })
  const mate = g.group && state.rules.groupsTogether ? GUESTS.find((o) => o.group === g.group && o.id !== g.id) : undefined
  const waiting = status === "check" || status === "routine"

  return (
    <li className="ob-move" data-status={status} data-open={open || undefined}>
      <div className="ob-move-top">
        <button type="button" id={`move-${g.id}`} className="ob-move-head" aria-expanded={open} aria-controls={`detail-${g.id}`} onClick={onToggle}>
          <span className="ob-move-who">
            <strong>{g.name}</strong>
            <span>{facts(g)}</span>
          </span>
          <span className="ob-move-where">
            <strong>
              <ArrowRight aria-hidden="true" /> {hotel.name}
            </strong>
            <span className="ob-move-state">
              <Badge tone={TONE[status]} dot>
                {status === "check" ? why : status === "held" ? "Room held" : status === "asking" ? "Asking the hotel" : "Routine"}
              </Badge>
              €{cost.total}
            </span>
          </span>
          <ChevronDown className="ob-chevron" aria-hidden="true" />
        </button>
        {status === "routine" && !open && (
          <Button variant="secondary" onClick={approve} disabled={state.asking.length > 0}>
            Approve<span className="sr-only"> {g.name}</span>
          </Button>
        )}
      </div>

      {open && (
        <div id={`detail-${g.id}`} className="ob-detail">
          <div className="ob-detail-cols">
            <div>
              <h3>Why this move</h3>
              <ul className="ob-reasons">
                {reasons(g, hotel, situation(state)).map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>What it costs</h3>
              <dl className="ob-cost">
                <div><dt>Room tonight</dt><dd>€{cost.room}</dd></div>
                {cost.taxi > 0 && <div><dt>{g.nights > 1 ? "Taxi, there and back" : "Taxi"}</dt><dd>€{cost.taxi}</dd></div>}
                <div><dt>Goodwill{g.tier ? `, ${g.tier}` : ""}</dt><dd>€{cost.goodwill}</dd></div>
                <div><dt>Total</dt><dd>€{cost.total}</dd></div>
              </dl>
            </div>
          </div>

          <h3>{state.sent ? "Message sent" : "Message, not sent yet"}</h3>
          <p className="ob-letter">{letter(g, hotel.id)}</p>

          {waiting && (
            <>
              <Button onClick={approve} disabled={state.asking.length > 0}>
                Approve {mate ? `with ${mate.name}` : "this move"}
              </Button>
              <Alternatives guest={g} plan={plan} state={state} dispatch={dispatch} />
            </>
          )}
        </div>
      )}
    </li>
  )
}

function Alternatives({ guest, plan, state, dispatch }: { guest: Guest; plan: Plan; state: State; dispatch: (a: Action) => void }) {
  const options = useMemo(() => alternatives(guest.id, situation(state), plan), [guest.id, plan, state])
  return (
    <div>
      <h3>Or choose another place</h3>
      <ul className="ob-options">
        {options.map((o) => (
          <li key={o.place}>
            <button type="button" className="ob-option" disabled={!!o.blocked || state.asking.length > 0} onClick={() => dispatch({ type: "place", guest: guest.id, place: o.place })}>
              <strong>{o.place === "here" ? "Keep here" : placeName(o.place)}</strong>
              <span className="ob-option-delta">{o.blocked ? "" : o.delta === 0 ? "Same cost" : `${o.delta > 0 ? "+" : "−"}€${Math.abs(o.delta)}`}</span>
              <span className="ob-option-effect">{o.blocked ?? (o.sideEffects.length ? `Also: ${o.sideEffects.join(", ")}` : "Nobody else changes")}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function letter(g: Guest, id: HotelId) {
  const h = hotelById(id)
  const first = g.name.includes("family") ? g.name : g.name.includes(" and ") ? g.name.replace(/ \w+$/, "") : g.name.split(" ")[0]
  const way = h.travel === "walk" ? `It is ${h.minutes} minutes on foot.` : `A taxi will be at the door, ${h.minutes} minutes away.`
  const back = g.nights > 1 ? " Your room here is ready from tomorrow, and we'll bring you back." : ""
  return `Dear ${first}, we are sorry. We took more bookings than we have rooms, and we can't host you tonight. ${h.name} is holding a room in your name and we are paying for it. ${way}${back} We have also set aside €${costOf(g, h).goodwill} for the trouble. ${HOTEL_NAME}`
}

// ─── Rules and history ───────────────────────────────────────────────────────

function RulesPanel({ state, dispatch, disabled }: { state: State; dispatch: (a: Action) => void; disabled: boolean }) {
  const { rules } = state
  // Dragging previews the number; the plan is rebuilt once, on release.
  const [draft, setDraft] = useState<number | null>(null)
  const commit = () => {
    if (draft !== null && draft !== rules.budget) dispatch({ type: "rules", rules: { budget: draft }, label: `Set the budget to €${draft}` })
    setDraft(null)
  }
  const toggles = [
    { key: "familiesStay", label: "Families with children stay here" },
    { key: "goldStay", label: "Gold members stay here" },
    { key: "groupsTogether", label: "Groups stay together" },
  ] as const

  return (
    <section id="rules" aria-labelledby="rules-title" className="ob-panel">
      <h2 id="rules-title">Your rules</h2>
      <fieldset disabled={disabled}>
        <legend className="sr-only">Rules the agent has to follow</legend>
        <label className="ob-range">
          <span>
            Budget for tonight <strong>€{draft ?? rules.budget}</strong>
          </span>
          <input type="range" min={900} max={1500} step={50} value={draft ?? rules.budget} onChange={(e) => setDraft(Number(e.target.value))} onPointerUp={commit} onKeyUp={commit} onBlur={commit} />
        </label>
        <Choice label="Furthest hotel" name="minutes" value={rules.maxMinutes} options={[10, 15, 25]} format={(n) => `${n} min`} onChange={(n) => dispatch({ type: "rules", rules: { maxMinutes: n }, label: `Limited hotels to ${n} minutes away` })} />
        {toggles.map((t) => (
          <div key={t.key} className="ob-toggle">
            <Switch label={t.label} checked={rules[t.key]} onChange={(on) => dispatch({ type: "rules", rules: { [t.key]: on }, label: `Turned ${on ? "on" : "off"}: ${t.label.toLowerCase()}` })} />
          </div>
        ))}
        <Choice label="Call a move routine up to" name="limit" value={rules.lowRiskLimit} options={[0, 165, 200]} format={(n) => (n ? `€${n}` : "Never")} onChange={(n) => dispatch({ type: "rules", rules: { lowRiskLimit: n }, label: n ? `Moves up to €${n} count as routine` : "Asked to check every move" })} />
      </fieldset>
    </section>
  )
}

function Choice({ label, name, value, options, format, onChange }: { label: string; name: string; value: number; options: number[]; format: (n: number) => string; onChange: (n: number) => void }) {
  return (
    <fieldset className="ob-choice">
      <legend>{label}</legend>
      <div>
        {options.map((n) => (
          <label key={n}>
            <input type="radio" name={name} checked={value === n} onChange={() => onChange(n)} />
            <span>{format(n)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function History({ state }: { state: State }) {
  return (
    <section aria-labelledby="history-title" className="ob-panel">
      <h2 id="history-title">History</h2>
      <ol className="ob-history" tabIndex={0} aria-label="History, newest first">
        {[...state.log].reverse().map((e) => (
          <li key={e.id} data-by={e.by}>
            <strong>{e.by}</strong> {e.text}
          </li>
        ))}
      </ol>
    </section>
  )
}
