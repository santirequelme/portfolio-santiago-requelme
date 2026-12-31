"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, ArrowUpRight } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"
import { CASE_STUDIES, getCaseStudy } from "@/lib/case-studies"
import { CaseStudyDemo } from "./demos"
import { MateDemo } from "./mate-demo"
import { EmailButton } from "@/components/email-button"
import { FocusText, Reveal } from "@/components/motion/reveal"
import { buttonClass, chipClass } from "@/lib/ui"

const enter = "enter-focus"

export function CaseStudyView({ slug }: { slug: string }) {
  const { language, t } = useLanguage()
  const study = getCaseStudy(slug)
  if (!study) return null
  const c = study.content[language]

  // Walk through the case studies in order; the last one leads to the design system.
  const nextStudy = CASE_STUDIES[CASE_STUDIES.indexOf(study) + 1]
  const next = nextStudy
    ? { href: `/work/${nextStudy.slug}`, title: nextStudy.content[language].title }
    : { href: "/design-system", title: t("projects.design-system.title") }

  return (
    <article className="relative z-10 mx-auto max-w-5xl px-4 pt-28 md:pt-40 pb-24">
      <Link
        href="/#projectList"
        className="hover-host inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 rounded"
      >
        <ArrowLeft data-fly="left" className="btn-fly h-4 w-4" aria-hidden="true" />
        <span className="hover-line">{t("case.back")}</span>
      </Link>

      <header className={`${enter} mt-8`}>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{t("case.eyebrow")}</p>
        <h1 className="mt-4 font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.05]">
          {c.title}
        </h1>
        <p className="mt-6 max-w-3xl text-lg md:text-xl text-muted-foreground leading-relaxed text-pretty">{c.summary}</p>

        <dl className="mt-10 grid gap-6 border-t border-border/40 pt-6 sm:grid-cols-3">
          {c.meta.map((m) => (
            <div key={m.label}>
              <dt className="text-xs uppercase tracking-wider text-muted-foreground">{m.label}</dt>
              <dd className="mt-1 text-sm md:text-base text-foreground">{m.value}</dd>
            </div>
          ))}
        </dl>

        {study.liveUrl && (
          <a
            href={study.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass("secondary", "md", "mt-8")}
          >
            {t("case.live")}
            <ArrowUpRight className="btn-fly h-4 w-4" aria-hidden="true" />
          </a>
        )}

        <div className="mt-6">
          <p className="sr-only">{t("case.stack")}</p>
          <ul className="flex flex-wrap gap-2">
            {study.stack.map((s) => (
              <li key={s} className={chipClass}>
                {s}
              </li>
            ))}
          </ul>
        </div>
      </header>

      <div className={`${enter} delay-300 mt-14 overflow-hidden rounded-card border border-border`}>
        <Image src={study.cover} alt="" width={1200} height={675} priority className="h-auto w-full" />
      </div>

      <section className="mt-20 grid gap-6 md:grid-cols-[1fr_2fr]">
        <FocusText text={c.challenge.title} className="font-display text-2xl md:text-3xl font-bold" />
        <Reveal as="p" index={2} className="text-base md:text-lg text-muted-foreground leading-relaxed">{c.challenge.body}</Reveal>
      </section>

      {study.video && c.video && (
        <section className="mt-20">
          <div className="grid gap-6 md:grid-cols-[1fr_2fr]">
            <FocusText text={c.video.title} className="font-display text-2xl md:text-3xl font-bold" />
            <Reveal as="p" index={2} className="text-base md:text-lg text-muted-foreground leading-relaxed">{c.video.body}</Reveal>
          </div>
          {/* Nothing downloads until someone presses play. */}
          <video
            src={study.video.src}
            poster={study.video.poster}
            width={1280}
            height={720}
            controls
            playsInline
            preload="none"
            aria-label={c.video.title}
            className="mt-8 aspect-video h-auto w-full rounded-card border border-border bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
          />
        </section>
      )}

      <section className="mt-20">
        <FocusText text={c.built.title} className="font-display text-2xl md:text-3xl font-bold" />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {c.built.items.map((item, i) => (
            <Reveal key={item.title} variant="plate" index={i % 2} className="rounded-card border border-border bg-card/70 p-6">
              <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
              <p className="mt-2 text-sm md:text-base text-muted-foreground leading-relaxed">{item.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {c.mate && (
        <section className="mt-20">
          <MateDemo lang={language} {...c.mate} />
        </section>
      )}

      <section className="mt-20">
        <FocusText text={c.decisions.title} className="font-display text-2xl md:text-3xl font-bold" />
        <ol className="mt-8 space-y-6">
          {c.decisions.items.map((item, i) => (
            <Reveal
              as="li"
              variant="plate"
              key={item.title}
              className="grid grid-cols-1 gap-6 rounded-card border border-border bg-card/70 p-6 md:p-8 lg:grid-cols-2 lg:items-start [&>*]:min-w-0"
            >
              <Reveal index={1}>
                <p className="font-mono text-xs text-primary">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 text-xl md:text-2xl font-semibold text-foreground">{item.title}</h3>
                <p className="mt-3 text-sm md:text-base text-muted-foreground leading-relaxed">{item.body}</p>
              </Reveal>
              {item.demo && <CaseStudyDemo id={item.demo} />}
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="mt-20 rounded-panel border border-border bg-card/70 p-6 md:p-10">
        <FocusText text={c.outcome.title} className="font-display text-2xl md:text-3xl font-bold" />
        <p className="mt-4 max-w-3xl text-base md:text-lg text-muted-foreground leading-relaxed">{c.outcome.body}</p>
      </section>

      <nav className="mt-16 flex flex-col gap-4 border-t border-border/40 pt-8 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href={next.href}
          className="hover-host inline-flex flex-col rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          <span className="text-xs uppercase tracking-wider text-muted-foreground">{t("case.next")}</span>
          <span className="mt-1 inline-flex items-center gap-1 text-lg font-semibold text-foreground">
            <span className="hover-line">{next.title}</span>
            <ArrowUpRight className="btn-fly h-4 w-4" aria-hidden="true" />
          </span>
        </Link>
        <EmailButton>{t("about.workWithMe")}</EmailButton>
      </nav>
    </article>
  )
}
