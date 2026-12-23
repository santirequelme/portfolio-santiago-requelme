"use client"

import React, { useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useLanguage } from "@/contexts/language-context"
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap"
import { Magnetic } from "./motion/magnetic"
import { buttonClass } from "@/lib/ui"
import { SectionMarker } from "./tech/annotations"
import { Ecosystem } from "./tech/ecosystem"
import { FocusText, Reveal } from "./motion/reveal"
import { focusSwap } from "@/lib/motion"

// ─── Types ────────────────────────────────────────────────────────────────────

interface StoryCardProps {
  title: string
  content: string
}

// ─── Sub-components at module level - never recreated on parent render ─────────

function StoryCard({ title, content }: StoryCardProps) {
  return (
    <article className="story-card relative rounded-card bg-card/60 border border-border overflow-hidden group transition-colors duration-300 hover:border-primary/30">
      {/* Progress rail - grows with scroll, highlighted on hover */}
      <div className="story-rail absolute left-0 top-0 bottom-0 w-[2px] origin-top bg-[linear-gradient(var(--brand-1),var(--brand-2),var(--brand-3))] opacity-60 group-hover:opacity-100 transition-opacity duration-500" />

      <div className="px-6 md:px-8 py-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.h3
            key={title}
            {...focusSwap}
            className="text-xl md:text-2xl font-semibold mb-4 text-foreground"
          >
            {title}
          </motion.h3>
        </AnimatePresence>

        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={content}
            {...focusSwap}
            className="text-muted-foreground text-base md:text-lg leading-relaxed"
          >
            {content}
          </motion.p>
        </AnimatePresence>
      </div>
    </article>
  )
}

function AboutMe({
  marker,
  title,
  intro,
  sections,
}: {
  marker: string
  title: string
  intro: string
  sections: { title: string; content: string }[]
}) {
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
        <p ref={introRef} className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-3xl">
          {intro.split(" ").map((word, i) => (
            <span key={`${word}-${i}`} className="intro-word">
              {word}{" "}
            </span>
          ))}
        </p>
      </div>

      <div className="space-y-6">
        {sections.map((section, i) => (
          <Reveal key={i} variant="plate">
            <StoryCard title={section.title} content={section.content} />
          </Reveal>
        ))}
      </div>
    </div>
  )
}

function CTAButton({ label }: { label: string }) {
  return (
    <Reveal className="flex justify-center pt-8">
      <Magnetic strength={0.4}>
        <motion.a
          href="mailto:santireke37@gmail.com"
          className={buttonClass("primary", "lg", "px-8")}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={label}
              {...focusSwap}
            >
              {label}
            </motion.span>
          </AnimatePresence>
        </motion.a>
      </Magnetic>
    </Reveal>
  )
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function ContentSections() {
  const { t } = useLanguage()
  const sectionRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        // Each story's rail fills while scrolling past.
        gsap.utils.toArray<HTMLElement>(".story-card").forEach((card) => {
          gsap.fromTo(
            card.querySelector(".story-rail"),
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: { trigger: card, start: "top 80%", end: "bottom 50%", scrub: true },
            },
          )
        })

      })
      return () => mm.revert()
    },
    { scope: sectionRef },
  )

  const sections = [
    { title: t("about.problemSolver.title"), content: t("about.problemSolver.content") },
    { title: t("about.changeMaker.title"), content: t("about.changeMaker.content") },
    { title: t("about.designChampion.title"), content: t("about.designChampion.content") },
  ]

  return (
    <section ref={sectionRef} className="relative overflow-x-clip py-24 px-4">
      <div className="mx-auto max-w-6xl space-y-32">
        <Ecosystem />
        <AboutMe
          marker={t("nav.about")}
          title={t("about.title")}
          intro={t("about.intro")}
          sections={sections}
        />
        <CTAButton label={t("about.workWithMe")} />
      </div>
    </section>
  )
}
