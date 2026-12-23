"use client"

import { useRef } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { useLanguage } from "@/contexts/language-context"
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap"
import { ROLES } from "@/lib/cv"
import { ArrowBadge } from "./motion/arrow-badge"
import { Magnetic } from "./motion/magnetic"
import { EmailButton } from "./email-button"
import { SectionMarker } from "./tech/annotations"
import { Ecosystem } from "./tech/ecosystem"
import { FocusText, Reveal } from "./motion/reveal"
import { focusSwap } from "@/lib/motion"

// Where the About claims come from: company and dates are read from the CV data.
const PROOF = [
  { role: "wellbeinn", href: "/work/wellbeinn-mate-app", link: "about.linkCase" },
  { role: "riu", href: "/cv#role-riu", link: "about.linkCv" },
  { role: "jobbex", href: "/cv#role-jobbex", link: "about.linkCv" },
]

// ─── Sub-components at module level - never recreated on parent render ─────────

function ProofRow({ role, href, link }: (typeof PROOF)[number]) {
  const { t, language } = useLanguage()
  const job = ROLES.find((r) => r.id === role)
  if (!job) return null

  return (
    <Link
      href={href}
      className="hover-host block rounded-control py-7 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:py-8"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={language}
          {...focusSwap}
          className="grid grid-cols-[1fr_auto] items-start gap-x-6 gap-y-3 md:grid-cols-[13rem_1fr_auto] md:gap-x-10"
        >
          <p className="text-sm leading-relaxed text-muted-foreground">
            <span className="block font-medium text-foreground">{job.company}</span>
            {job.period[language]}
          </p>
          <div className="col-span-2 row-start-2 max-w-2xl md:col-span-1 md:row-start-auto">
            <h3 className="text-xl font-semibold text-foreground md:text-2xl">
              <span className="hover-line">{t(`about.${role}.title`)}</span>
            </h3>
            <p className="mt-2 text-pretty leading-relaxed text-muted-foreground md:text-lg">{t(`about.${role}.content`)}</p>
          </div>
          <span className="flex items-center gap-3 text-sm text-muted-foreground">
            {t(link)}
            <ArrowBadge />
          </span>
        </motion.div>
      </AnimatePresence>
    </Link>
  )
}

function AboutMe({ marker, title, intro, path }: { marker: string; title: string; intro: string; path: string }) {
  const introRef = useRef<HTMLParagraphElement>(null)

  // Intro words light up one by one as the paragraph scrolls through the
  // viewport. Rebuilt when the language (and therefore the words) changes.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          ".intro-word",
          { opacity: 0.35 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: {
              trigger: introRef.current,
              start: "top 85%",
              end: "bottom 45%",
              scrub: true,
            },
          },
        )
      })
      return () => mm.revert()
    },
    { scope: introRef, dependencies: [intro], revertOnUpdate: true },
  )

  return (
    <div id="about" className="scroll-mt-28 space-y-12">
      <SectionMarker index="03" label={marker} />
      <div>
        <FocusText text={title} className="font-display text-4xl md:text-5xl font-bold mb-6" />
        <p ref={introRef} className="max-w-3xl text-xl leading-relaxed text-foreground md:text-2xl">
          {intro.split(" ").map((word, i) => (
            <span key={`${word}-${i}`} className="intro-word">
              {word}{" "}
            </span>
          ))}
        </p>
        <Reveal as="p" className="mt-5 max-w-2xl text-pretty leading-relaxed text-muted-foreground md:text-lg">
          {path}
        </Reveal>
      </div>

      <ul className="divide-y divide-border border-y border-border">
        {PROOF.map((row) => (
          <Reveal key={row.role} as="li" variant="plate">
            <ProofRow {...row} />
          </Reveal>
        ))}
      </ul>
    </div>
  )
}

function CTAButton({ label }: { label: string }) {
  return (
    <Reveal className="flex justify-center pt-8">
      <Magnetic strength={0.4}>
        <EmailButton className="px-8">{label}</EmailButton>
      </Magnetic>
    </Reveal>
  )
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function ContentSections() {
  const { t } = useLanguage()

  return (
    <section className="relative overflow-x-clip py-24 px-4">
      <div className="mx-auto max-w-6xl space-y-32">
        <Ecosystem />
        <AboutMe
          marker={t("nav.about")}
          title={t("about.title")}
          intro={t("about.intro")}
          path={t("about.path")}
        />
        <CTAButton label={t("about.workWithMe")} />
      </div>
    </section>
  )
}
