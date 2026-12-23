"use client"

import { useRef } from "react"
import { useLanguage } from "@/contexts/language-context"
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap"
import { Magnetic } from "./motion/magnetic"
import { EmailButton } from "./email-button"
import { SectionMarker } from "./tech/annotations"
import { Ecosystem } from "./tech/ecosystem"
import { FocusText, Reveal } from "./motion/reveal"

const STRENGTHS = [1, 2, 3, 4, 5, 6]

function AboutMe() {
  const { t } = useLanguage()
  const intro = t("about.intro")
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
      <SectionMarker index="03" label={t("nav.about")} />
      <div>
        <FocusText text={t("about.title")} className="font-display text-4xl md:text-5xl font-bold mb-6" />
        <p ref={introRef} className="max-w-3xl text-xl leading-relaxed text-foreground md:text-2xl">
          {intro.split(" ").map((word, i) => (
            <span key={`${word}-${i}`} className="intro-word">
              {word}{" "}
            </span>
          ))}
        </p>
        <Reveal as="p" className="mt-5 max-w-2xl text-pretty leading-relaxed text-muted-foreground md:text-lg">
          {t("about.path")}
        </Reveal>
      </div>

      <div>
        <Reveal as="h3" className="mb-8 font-sans text-base font-medium text-foreground">
          {t("about.strengths")}
        </Reveal>
        <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-14">
          {STRENGTHS.map((n, i) => (
            <Reveal key={n} as="li" index={i % 3} className="border-t border-border pt-5">
              <h4 className="text-xl font-semibold text-foreground md:text-2xl">{t(`about.s${n}.title`)}</h4>
              <p className="mt-3 text-pretty leading-relaxed text-muted-foreground">{t(`about.s${n}.content`)}</p>
            </Reveal>
          ))}
        </ul>
      </div>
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
        <AboutMe />
        <CTAButton label={t("about.workWithMe")} />
      </div>
    </section>
  )
}
