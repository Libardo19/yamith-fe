'use client'

import { MessageCircle } from 'lucide-react'
import { sedeWhatsapp, whatsappLink } from '@/content/site'
import { track } from '@/lib/analytics'

/** Botón flotante de WhatsApp. Usa el número de la sede o, si no tiene, el general del consultorio. */
export function WhatsAppFloat({ whatsapp }: { whatsapp: string }) {
  return (
    <a
      href={whatsappLink(sedeWhatsapp(whatsapp))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      onClick={() => track('whatsapp_click', { ubicacion: 'flotante' })}
      className="fixed right-4 bottom-4 z-30 inline-flex size-14 items-center justify-center rounded-full bg-[#25d366] text-navy-950 shadow-lg shadow-black/20 transition-transform hover:scale-105 sm:right-6 sm:bottom-6"
    >
      <MessageCircle className="size-7" aria-hidden />
    </a>
  )
}
