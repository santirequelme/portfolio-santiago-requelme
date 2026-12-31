"use client"

import { useEffect, useRef, useState } from "react"
import { Activity, ClipboardList, House, Moon, RotateCcw, Sparkles, Utensils, Waves, Zap } from "lucide-react"
import type { Lang } from "@/lib/case-studies"
import { cn } from "@/lib/utils"

type Topic = "recovery" | "sleep" | "train" | "food" | "balance"
type Card = { label: string; value: string; unit: string; fill: number; color: string }
type Part = string | Card

const TOPICS: Topic[] = ["recovery", "sleep", "train", "food", "balance"]
const PILLARS = [
  { topic: "sleep", Icon: Moon },
  { topic: "train", Icon: Activity },
  { topic: "food", Icon: Utensils },
  { topic: "balance", Icon: Waves },
] as const

const COPY: Record<
  Lang,
  {
    hello: string
    today: string
    online: string
    typing: string
    again: string
    log: string
    note: string
    dock: string[]
    pillars: Record<(typeof PILLARS)[number]["topic"], [string, string]>
    chat: Record<Topic, { question: string; answer: Part[] }>
  }
> = {
  en: {
    hello: "Hi, I'm MATE. Ask me about your data, or start with one of these.",
    today: "Today",
    online: "online",
    typing: "MATE is typing",
    again: "Start again",
    log: "Conversation with MATE",
    note: "Interactive demo with sample data and scripted answers.",
    dock: ["Home", "Plan", "Activity", "MATE", "Metabolism"],
    pillars: {
      sleep: ["Sleep", "Night routines based on how you really slept."],
      train: ["Train", "Intensity that matches today's recovery."],
      food: ["Food", "Ideas that fit what you burned today."],
      balance: ["Balance", "Stress, calm and guided breathing."],
    },
    chat: {
      recovery: {
        question: "How is my recovery?",
        answer: [
          "Very good: 84 out of 100, +6 vs yesterday. You got 1 h 12 of deep sleep, the most restorative stage.",
          { label: "Recovery", value: "84", unit: "/100", fill: 84, color: "#4B9EFF" },
          "You can ask more of your body today.",
        ],
      },
      sleep: {
        question: "How can I sleep better?",
        answer: [
          "Last night you slept 7 h 05, 25 min short of your goal. Your best nights start before 23:30.",
          { label: "Sleep efficiency", value: "94", unit: "%", fill: 94, color: "#5FE6D8" },
          "Let's try this week: screens off at 23:00 and dinner 2 h before bed.",
        ],
      },
      train: {
        question: "What should I train today?",
        answer: [
          "With recovery at 84 and low stress, today is a strength day: 45 min at moderate to high intensity.",
          { label: "Target load", value: "64", unit: "/100", fill: 64, color: "#F5A623" },
          "Finish with 10 min of mobility. Something easy tomorrow.",
        ],
      },
      food: {
        question: "What should I have for dinner?",
        answer: [
          "You've burned 248 active kcal and beat your step goal. Go for protein and vegetables, plus complex carbs if you train tomorrow.",
          "Take a photo of your plate and I'll estimate the calories.",
        ],
      },
      balance: {
        question: "I'm stressed, what should I do?",
        answer: [
          "You've had 5 h 10 of calm today, 42 min more than usual. You're doing better than you feel.",
          { label: "Time calm", value: "5h 10", unit: "", fill: 61, color: "#5FE6D8" },
          "Shall we do 3 minutes of slow breathing? I'll guide you.",
        ],
      },
    },
  },
  es: {
    hello: "Hola, soy MATE. Pregúntame por tus datos o empieza con una de estas.",
    today: "Hoy",
    online: "en línea",
    typing: "MATE está escribiendo",
    again: "Empezar de nuevo",
    log: "Conversación con MATE",
    note: "Demo interactiva con datos de ejemplo y respuestas preparadas.",
    dock: ["Inicio", "Plan", "Actividad", "MATE", "Metabolismo"],
    pillars: {
      sleep: ["Sueño", "Rutinas de noche según cómo dormiste de verdad."],
      train: ["Entreno", "Intensidad acorde a tu recuperación de hoy."],
      food: ["Comida", "Ideas según lo que gastaste hoy."],
      balance: ["Equilibrio", "Estrés, calma y respiración guiada."],
    },
    chat: {
      recovery: {
        question: "¿Cómo está mi recuperación?",
        answer: [
          "Muy bien: 84 sobre 100, +6 frente a ayer. Tuviste 1 h 12 de sueño profundo, la fase más reparadora.",
          { label: "Recuperación", value: "84", unit: "/100", fill: 84, color: "#4B9EFF" },
          "Hoy puedes exigirle más a tu cuerpo.",
        ],
      },
      sleep: {
        question: "¿Cómo puedo dormir mejor?",
        answer: [
          "Anoche dormiste 7 h 05, 25 min menos que tu objetivo. Tus mejores noches empiezan antes de las 23:30.",
          { label: "Eficiencia del sueño", value: "94", unit: "%", fill: 94, color: "#5FE6D8" },
          "Probemos esta semana: sin pantallas desde las 23:00 y cenar 2 h antes de dormir.",
        ],
      },
      train: {
        question: "¿Qué entreno hoy?",
        answer: [
          "Con la recuperación en 84 y poco estrés, hoy toca fuerza: 45 min a intensidad moderada o alta.",
          { label: "Carga objetivo", value: "64", unit: "/100", fill: 64, color: "#F5A623" },
          "Termina con 10 min de movilidad. Mañana, algo suave.",
        ],
      },
      food: {
        question: "¿Qué ceno hoy?",
        answer: [
          "Llevas 248 kcal activas y superaste tu objetivo de pasos. Mejor proteína y verduras, y carbohidratos complejos si mañana entrenas.",
          "Haz una foto de tu plato y te estimo las calorías.",
        ],
      },
      balance: {
        question: "Tengo estrés, ¿qué hago?",
        answer: [
          "Hoy llevas 5 h 10 de calma, 42 min más de lo habitual. Estás mejor de lo que sientes.",
          { label: "Tiempo en calma", value: "5h 10", unit: "", fill: 61, color: "#5FE6D8" },
          "¿Hacemos 3 minutos de respiración lenta? Te guío.",
        ],
      },
    },
  },
}

const DOCK_ICONS = [House, ClipboardList, Activity, Sparkles, Zap]
const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00FB67]"

export function MateDemo({ lang, title, body }: { lang: Lang; title: string; body: string }) {
  const t = COPY[lang]
  // Topics, not text, so the conversation follows the language switch.
  const [asked, setAsked] = useState<Topic[]>([])
  const [shown, setShown] = useState(0) // parts of the last answer already on screen
  const log = useRef<HTMLDivElement>(null)

  const last = asked.at(-1)
  const next = last && t.chat[last].answer[shown]
  const busy = next !== undefined

  const ask = (topic: Topic) => {
    if (busy) return
    setAsked((a) => [...a, topic])
    setShown(0)
  }

  // Answers arrive in parts, as if typed.
  useEffect(() => {
    if (next === undefined) return
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    const delay = still ? 0 : typeof next === "string" ? 1200 + Math.min(900, next.length * 8) : 900
    const timer = setTimeout(() => setShown((n) => n + 1), delay)
    return () => clearTimeout(timer)
  }, [next, asked.length])

  useEffect(() => {
    const el = log.current
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    el?.scrollTo({ top: el.scrollHeight, behavior: still ? "auto" : "smooth" })
  }, [asked.length, shown, lang])

  // Opens with one question, once, when the chat is on screen.
  useEffect(() => {
    const el = log.current
    if (!el) return
    let timer: ReturnType<typeof setTimeout>
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        seen.disconnect()
        timer = setTimeout(() => setAsked((a) => (a.length ? a : ["recovery"])), 900)
      },
      { threshold: 0.6 },
    )
    seen.observe(el)
    return () => {
      seen.disconnect()
      clearTimeout(timer)
    }
  }, [])

  const left = TOPICS.filter((topic) => !asked.includes(topic))

  return (
    <div className="grid items-center gap-10 overflow-hidden rounded-panel bg-[#071017] bg-[radial-gradient(70%_60%_at_70%_0%,#0b3a24_0%,transparent_70%)] px-5 py-10 text-white sm:px-10 lg:grid-cols-[1fr_auto] lg:gap-14 lg:px-14 lg:py-14">
      <div className="min-w-0">
        <h2 className="font-display text-3xl font-bold md:text-4xl">{title}</h2>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-[#C3CCD3] md:text-lg">{body}</p>
        {/* Small screens use the suggestions inside the phone. */}
        <div className="mt-8 hidden max-w-xl grid-cols-2 gap-3 lg:grid">
          {PILLARS.map(({ topic, Icon }) => (
            <button
              key={topic}
              type="button"
              aria-disabled={busy}
              onClick={() => ask(topic)}
              className={cn(
                "rounded-card border p-4 text-left transition-colors duration-300",
                focusRing,
                last === topic ? "border-[#00FB67]/50 bg-[#00FB67]/10" : "border-white/10 bg-white/[0.04] hover:border-white/25",
              )}
            >
              <span className="flex items-center gap-2.5 font-semibold">
                <Icon className="h-[18px] w-[18px] text-[#00FB67]" aria-hidden="true" />
                {t.pillars[topic][0]}
              </span>
              <span className="mt-1.5 block text-sm leading-snug text-[#AEB9C2]">{t.pillars[topic][1]}</span>
            </button>
          ))}
        </div>
        <p className="mt-6 text-sm text-[#AEB9C2]">{t.note}</p>
      </div>

      <div className="mx-auto flex h-[640px] w-full max-w-[330px] flex-col overflow-hidden rounded-[52px] border-[9px] border-[#11181d] bg-[radial-gradient(130%_70%_at_50%_-8%,#1D2E38_0%,#0A141B_55%,#05080B_100%)] shadow-[0_0_0_1.5px_#2a3136,0_40px_80px_-30px_#000]">
        <div className="flex items-center justify-between px-6 pt-4 text-xs font-semibold" aria-hidden="true">
          <span>9:41</span>
          <span className="h-6 w-20 rounded-full bg-black" />
          <span>5G</span>
        </div>
        <div className="flex items-center gap-2.5 px-4 pb-3 pt-4">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#7DFFB0,#00B348)] text-sm font-bold text-[#04140A]" aria-hidden="true">
            M
          </span>
          <p className="font-semibold leading-tight">
            MATE <span className="block text-xs font-medium text-[#4DFF93]">{t.online}</span>
          </p>
        </div>

        <div
          ref={log}
          role="log"
          aria-label={t.log}
          tabIndex={0}
          className={cn("flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain px-3.5 pb-3 text-[13px] leading-snug [scrollbar-width:none]", focusRing, "focus-visible:ring-inset")}
        >
          <p className="mb-1 text-center text-[11px] text-[#AEB9C2]">{t.today}</p>
          <Bubble>{t.hello}</Bubble>
          {asked.map((topic, i) => {
            const current = i === asked.length - 1
            const { question, answer } = t.chat[topic]
            return (
              <div key={i} className="flex flex-col gap-2">
                <Bubble mine>{question}</Bubble>
                {(current ? answer.slice(0, shown) : answer).map((part, j) =>
                  typeof part === "string" ? <Bubble key={j}>{part}</Bubble> : <Metric key={j} card={part} today={t.today} />,
                )}
                {current && busy && (
                  <span className="mate-typing" role="img" aria-label={t.typing}>
                    <i />
                    <i />
                    <i />
                  </span>
                )}
              </div>
            )
          })}
        </div>

        <div className="flex gap-1.5 overflow-x-auto px-3.5 py-2.5 [scrollbar-width:none]">
          {left.map((topic) => (
            <button
              key={topic}
              type="button"
              aria-disabled={busy}
              onClick={() => {
                if (busy) return
                ask(topic)
                log.current?.focus({ preventScroll: true }) // this button is about to go
              }}
              className={cn("min-h-11 flex-none rounded-full border border-white/15 bg-white/[0.07] px-3.5 text-[13px] transition-colors hover:border-[#00FB67]/40 hover:bg-[#00FB67]/10 focus-visible:ring-inset", focusRing)}
            >
              {t.chat[topic].question}
            </button>
          ))}
          {!left.length && (
            <button
              type="button"
              aria-disabled={busy}
              onClick={() => {
                if (busy) return
                setAsked([])
                setShown(0)
                log.current?.focus({ preventScroll: true })
              }}
              className={cn("inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 text-[13px] focus-visible:ring-inset", focusRing)}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {t.again}
            </button>
          )}
        </div>

        <div className="mx-2.5 mb-2.5 grid grid-cols-5 rounded-[30px] border border-white/[0.07] bg-[#14202880] p-1" aria-hidden="true">
          {t.dock.map((label, i) => {
            const Icon = DOCK_ICONS[i]
            const on = label === "MATE"
            return (
              <span key={label} className={cn("flex h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-3xl text-[9px] font-medium", on ? "bg-white/10 text-white" : "text-[#AEB9C2]")}>
                <Icon className={cn("h-[18px] w-[18px]", on && "text-[#00FB67]")} />
                {label}
              </span>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function Bubble({ mine, children }: { mine?: boolean; children: string }) {
  return (
    <p
      className={cn(
        "mate-in max-w-[86%] rounded-2xl px-3 py-2.5",
        mine ? "self-end rounded-br-md bg-[#00FB67] font-medium text-[#04140A]" : "self-start rounded-bl-md border border-white/[0.08] bg-white/[0.07]",
      )}
    >
      {children}
    </p>
  )
}

function Metric({ card, today }: { card: Card; today: string }) {
  return (
    <div className="mate-in w-[86%] self-start rounded-2xl border border-white/[0.08] bg-white/[0.05] px-3 py-3">
      <p className="flex justify-between text-xs text-[#C3CCD3]">
        <span>{card.label}</span>
        <span>{today}</span>
      </p>
      <p className="mt-1 text-3xl font-semibold tracking-tight" style={{ color: card.color }}>
        {card.value}
        <span className="text-sm font-medium text-[#AEB9C2]">{card.unit}</span>
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
        <div className="mate-fill h-full rounded-full" style={{ width: `${card.fill}%`, background: card.color }} />
      </div>
    </div>
  )
}
