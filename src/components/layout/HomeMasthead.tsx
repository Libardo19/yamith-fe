'use client'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Logo } from '@/components/ui/Logo'
import type { ProcedureCategory } from '@/types/api'

export interface MenuProcedure {
  slug: string
  name: string
  category: ProcedureCategory
}

const categories: ProcedureCategory[] = ['FACIAL', 'CORPORAL', 'MAMARIO']
const groupLabels: Record<ProcedureCategory, string> = {
  FACIAL: 'Faciales',
  CORPORAL: 'Corporales',
  MAMARIO: 'Mamarios'
}

/** Procedimientos agrupados por categoría, en el orden del catálogo. */
const groupProcedures = (procedures: MenuProcedure[]) =>
  categories
    .map((cat) => ({ cat, items: procedures.filter((p) => p.category === cat) }))
    .filter((g) => g.items.length)
const links = [
  { href: '/', label: 'Inicio' },
  { href: '/sobre-el-doctor', label: 'El doctor' },
  { href: '/procedimientos', label: 'Procedimientos' },
  { href: '/#enfoque', label: 'Nuestro enfoque' },
  { href: '/#tecnologia', label: 'Tecnología' },
  { href: '/login', label: 'Portal' },
  { href: '/contacto', label: 'Contacto' }
]
export function HomeMasthead({ procedures }: { procedures: MenuProcedure[] }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const groups = groupProcedures(procedures)
  const inProcedures = pathname.startsWith('/procedimientos')
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    addEventListener('keydown', close)
    return () => removeEventListener('keydown', close)
  }, [open])
  return (
    <header className="home-masthead">
      <Image
        src="/images/quirofano-oscuro.webp"
        alt=""
        fill
        sizes="100vw"
        className="masthead-background"
      />
      <div className="masthead-content">
        <Logo tone="light" />
        <button
          ref={toggle}
          type="button"
          className="masthead-toggle"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-controls="masthead-mobile"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? '✕' : '☰'}
        </button>
        <nav className="masthead-nav" aria-label="Principal">
          {links.map((l) =>
            l.href === '/procedimientos' && groups.length ? (
              <div key={l.href} className="masthead-dropdown">
                <Link
                  href={l.href}
                  aria-current={pathname === l.href ? 'page' : undefined}
                  data-active={inProcedures || undefined}
                  aria-haspopup="true"
                >
                  {l.label} <span aria-hidden>▾</span>
                </Link>
                <ul className="masthead-dropdown-panel">
                  {groups.map((g) => (
                    <li key={g.cat} className="masthead-sub">
                      <Link href={`/procedimientos#cat-${g.cat}`}>
                        {groupLabels[g.cat]} <span aria-hidden>›</span>
                      </Link>
                      <ul className="masthead-sub-panel">
                        {g.items.map((p) => (
                          <li key={p.slug}>
                            <Link
                              href={`/procedimientos/${p.slug}`}
                              aria-current={
                                pathname === `/procedimientos/${p.slug}` ? 'page' : undefined
                              }
                            >
                              {p.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <Link
                key={l.href}
                href={l.href}
                aria-current={l.href === pathname ? 'page' : undefined}
              >
                {l.label}
              </Link>
            )
          )}
        </nav>
        <nav id="masthead-mobile" aria-label="Móvil" hidden={!open}>
          {links.map((l) =>
            l.href === '/procedimientos' && groups.length ? (
              <details key={l.href} className="masthead-mobile-group" open={inProcedures}>
                <summary>{l.label}</summary>
                <Link href="/procedimientos" onClick={() => setOpen(false)}>
                  Ver todos
                </Link>
                {groups.map((g) => (
                  <div key={g.cat}>
                    <p>{groupLabels[g.cat]}</p>
                    {g.items.map((p) => (
                      <Link
                        key={p.slug}
                        href={`/procedimientos/${p.slug}`}
                        aria-current={pathname === `/procedimientos/${p.slug}` ? 'page' : undefined}
                        onClick={() => setOpen(false)}
                      >
                        {p.name}
                      </Link>
                    ))}
                  </div>
                ))}
              </details>
            ) : (
              <Link
                key={l.href}
                href={l.href}
                aria-current={l.href === pathname ? 'page' : undefined}
                onClick={() => setOpen(false)}
              >
                {l.label}
              </Link>
            )
          )}
        </nav>
      </div>
    </header>
  )
}
