import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ContactSection } from '@/components/landing/ContactSection'
import { Process } from '@/components/landing/Process'
import { ProcedureArticle } from '@/components/landing/ProcedureArticle'
import { LandingMotion } from '@/components/landing/LandingMotion'
import {
  ReferenceDoctor,
  ReferenceFaq,
  ReferenceTechnology
} from '@/components/landing/ReferenceLanding'
import {
  hasMoreContent,
  ProcedureHero,
  ProcedureRecovery,
  ProcedureWhatIs
} from '@/components/landing/ProcedureSheet'
import { ProcedureJsonLd } from '@/components/seo/JsonLd'
import { getGallery, getProcedure, getProcedures, getSedes } from '@/lib/public-data'

export async function generateStaticParams() {
  return (await getProcedures()).map((p) => ({ slug: p.slug }))
}

export async function generateMetadata(
  props: PageProps<'/procedimientos/[slug]'>
): Promise<Metadata> {
  const { slug } = await props.params
  const p = await getProcedure(slug)
  if (!p) return {}
  return {
    title: p.seoTitle ?? p.name,
    description: p.seoDescription ?? p.summary,
    alternates: { canonical: `/procedimientos/${p.slug}` },
    openGraph: p.imageUrl ? { images: [p.imageUrl] } : null
  }
}

export default async function ProcedurePage(props: PageProps<'/procedimientos/[slug]'>) {
  const { slug } = await props.params
  const [procedure, procedures, sedes, gallery] = await Promise.all([
    getProcedure(slug),
    getProcedures(),
    getSedes(),
    getGallery()
  ])
  if (!procedure) notFound()
  // Antes y después de este procedimiento (Panel → Galería); el primero publicado.
  const result = gallery.find((g) => g.procedure?.slug === procedure.slug) ?? null

  return (
    <LandingMotion>
      <ProcedureJsonLd procedure={procedure} />
      <ProcedureHero procedure={procedure} />
      <ProcedureWhatIs procedure={procedure} result={result} />
      <ProcedureRecovery procedure={procedure} />
      <ReferenceDoctor />
      {hasMoreContent(procedure) ? <ProcedureArticle procedure={procedure} skipIntro /> : null}
      {procedure.slug === 'recuperacion-posoperatoria' ? <Process recovery /> : null}
      {procedure.faq.length ? (
        <ReferenceFaq items={procedure.faq} procedureName={procedure.name} />
      ) : null}
      <ReferenceTechnology />
      <ContactSection sedes={sedes} procedures={procedures} defaultProcedure={procedure.slug} />
    </LandingMotion>
  )
}
