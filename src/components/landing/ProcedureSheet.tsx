import Image from 'next/image'
import { CalendarDays, Clock, HeartPulse } from 'lucide-react'
import { BeforeAfterSlider } from '@/components/gallery/BeforeAfterSlider'
import { ButtonLink } from '@/components/ui/Button'
import { brand, doctor, whatsappLink } from '@/content/site'
import { technologyImage } from '@/content/technology-images'
import { parseProcedureContent } from '@/lib/procedure-content'
import type { GalleryItem, ProcedureDetail } from '@/types/api'

/**
 * Ficha de procedimiento: portada, "¿Qué es?" con antes/después, datos rápidos y
 * apartados de recuperación, postoperatorio y cuidados.
 */

const photo = (p: ProcedureDetail) =>
  technologyImage(p.imageUrl ?? '/images/doctor-consultorio.webp')

/**
 * Punto de enfoque de cada foto de la portada (dónde está la cara del doctor, el equipo
 * o los implantes), para que al recortarla no se pierda lo importante. Las fotos que se
 * suban desde el panel usan el valor por defecto (tercio superior).
 */
const focus: Record<string, string> = {
  '/images/doctor-consultorio.webp': '50% 22%',
  '/images/doctor-traje.webp': '50% 14%',
  '/images/doctor-hero-editorial.webp': '50% 14%',
  '/images/valoracion-tablet.webp': '45% 22%',
  '/images/valoracion-implantes.webp': '45% 40%',
  '/images/implantes.webp': '50% 62%',
  '/images/quirofano-lampara.webp': '55% 45%',
  '/images/quirofano-oscuro.webp': '55% 32%',
  '/images/quirofano-cirugia.webp': '55% 30%',
  '/images/marcacion.webp': '45% 35%',
  '/images/tec-hiperbarica.webp': '30% 35%',
  '/images/lavado.webp': '68% 35%',
  '/images/tec-vaser-retraction.webp': '50% 45%',
  '/images/tec-doctor-equipos.webp': '50% 45%',
  '/images/tec-retraction.webp': '60% 55%'
}
const focusOf = (p: ProcedureDetail) => focus[p.imageUrl ?? ''] ?? '50% 30%'

export function ProcedureHero({ procedure }: { procedure: ProcedureDetail }) {
  return (
    <section className="procedure-sheet-hero">
      <div className="procedure-sheet-hero-media">
        <Image
          src={photo(procedure)}
          alt=""
          fill
          preload
          sizes="(min-width: 900px) 50vw, 100vw"
          className="procedure-sheet-hero-bg"
          style={{ objectPosition: focusOf(procedure) }}
        />
      </div>
      <div className="reference-inner procedure-sheet-hero-copy" data-reveal="text">
        <p className="reference-eyebrow">{brand.cities.join(' / ')} – Colombia</p>
        <h1>{procedure.name}</h1>
        <p>{procedure.summary}</p>
        <a
          href={whatsappLink(
            brand.whatsapp,
            `Hola, quiero cotizar el procedimiento de ${procedure.name} con el ${brand.name}.`
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="procedure-sheet-quote"
        >
          Quiero cotizar mi procedimiento
        </a>
      </div>
    </section>
  )
}

/**
 * "¿Qué es…?": el antes y después publicado en la galería para este procedimiento
 * (se sube y se cambia en Panel → Galería). Si aún no hay, la foto actual del procedimiento.
 */
export function ProcedureWhatIs({
  procedure,
  result
}: {
  procedure: ProcedureDetail
  result: GalleryItem | null
}) {
  const [intro] = parseProcedureContent(procedure.content)
  return (
    <section className="procedure-sheet-what">
      <div className="reference-inner procedure-sheet-what-grid">
        <figure data-reveal="image">
          {result ? (
            <>
              <BeforeAfterSlider
                before={result.beforeImageUrl}
                after={result.afterImageUrl}
                label={procedure.name}
              />
              <figcaption>
                Arrastra la línea para comparar. Publicado con autorización del paciente; los
                resultados varían en cada persona.
              </figcaption>
            </>
          ) : (
            <div className="procedure-sheet-photo">
              <Image
                src={photo(procedure)}
                alt={procedure.name}
                fill
                sizes="(min-width: 900px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
          )}
        </figure>
        <div data-reveal="text">
          <h2>¿Qué es {procedure.name.replace(/\s*\(.*\)$/, '')}?</h2>
          {(intro?.paragraphs ?? [procedure.summary]).map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>
      <ProcedureFacts procedure={procedure} />
    </section>
  )
}

function ProcedureFacts({ procedure }: { procedure: ProcedureDetail }) {
  const facts = [
    { icon: Clock, value: procedure.surgeryTime, label: 'Tiempo quirúrgico estimado' },
    { icon: CalendarDays, value: procedure.recoveryTime, label: 'Tiempo de recuperación' },
    { icon: HeartPulse, value: procedure.postopTime, label: 'Tiempo de postoperatorio' }
  ].filter((f) => f.value)
  return (
    <div className="reference-inner procedure-sheet-facts">
      {facts.length ? (
        <ul>
          {facts.map(({ icon: Icon, value, label }) => (
            <li key={label} data-reveal="text">
              <Icon aria-hidden strokeWidth={1.3} />
              <strong>{value}</strong>
              <span>{label}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <ButtonLink href="#agendar">Quiero agendar mi valoración</ButtonLink>
    </div>
  )
}

export function ProcedureRecovery({ procedure }: { procedure: ProcedureDetail }) {
  const items = [
    { title: 'Tiempo de recuperación', body: procedure.recoveryInfo },
    { title: 'Postoperatorio', body: procedure.postopInfo },
    { title: 'Cuidados postoperatorios', list: procedure.postopCare }
  ].filter((i) => i.body || i.list?.length)
  return (
    <section className="procedure-sheet-recovery diagonal-dark">
      <div className="reference-inner">
        {items.length ? (
          <div className="procedure-sheet-accordion">
            {items.map((item, i) => (
              <details key={item.title} open={i === 0}>
                <summary>
                  <span aria-hidden />
                  {item.title}
                </summary>
                {item.body ? <p>{item.body}</p> : null}
                {item.list?.length ? (
                  <ul>
                    {item.list.map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                ) : null}
              </details>
            ))}
          </div>
        ) : null}
        <blockquote data-reveal="text">
          <p>
            Más que cirugías, {doctor.experienceYears} años dedicados a <em>transformar vidas.</em>
          </p>
          <footer>
            {brand.name}
            <small>Cirujano plástico</small>
          </footer>
        </blockquote>
      </div>
    </section>
  )
}

/** Lo que el contenido trae después de la introducción (apartados `##`), si hay. */
export const hasMoreContent = (procedure: ProcedureDetail) =>
  parseProcedureContent(procedure.content).length > 1
