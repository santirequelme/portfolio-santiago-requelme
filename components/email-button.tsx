"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { useLanguage } from "@/contexts/language-context"
import { buttonClass, type ButtonSize } from "@/lib/ui"

export const EMAIL = "santireke37@gmail.com"

/**
 * Contact button. Opens the mail app and also copies the address, because on
 * many computers a mailto link does nothing. The label refocuses to say so.
 */
export function EmailButton({
  children,
  size = "lg",
  subject,
  className,
}: {
  children: ReactNode
  size?: ButtonSize
  subject?: string
  className?: string
}) {
  const { t } = useLanguage()
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
    } catch {
      return // No permission: the mail link still works, so claim nothing.
    }
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 2200)
  }

  return (
    <>
      <a
        href={`mailto:${EMAIL}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`}
        onClick={copy}
        data-swapped={copied || undefined}
        className={buttonClass("primary", size, className)}
      >
        {/* Both labels share one cell, so the button never changes width. */}
        <span className="btn-swap">
          <span className="inline-flex items-center justify-center gap-2">{children}</span>
          <span aria-hidden="true">{size === "sm" ? t("email.copiedShort") : t("email.copied")}</span>
        </span>
      </a>
      <span role="status" className="sr-only">
        {copied ? t("email.copied") : ""}
      </span>
    </>
  )
}
