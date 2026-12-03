'use client'

import { brand } from '@/content/site'
import { track } from '@/lib/analytics'

/** Botón flotante de Instagram, encima del de WhatsApp. */
export function InstagramFloat() {
  return (
    <a
      href={`https://www.instagram.com/${brand.instagram}/`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Síguenos en Instagram"
      onClick={() => track('instagram_click', { ubicacion: 'flotante' })}
      className="fixed right-4 bottom-22 z-30 inline-flex size-14 items-center justify-center rounded-full bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fdf497_5%,#fd5949_45%,#d6249f_60%,#285aeb_90%)] text-white shadow-lg shadow-black/20 transition-transform hover:scale-105 sm:right-6 sm:bottom-24"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    </a>
  )
}
