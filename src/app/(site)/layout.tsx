import { InstagramFloat } from '@/components/layout/InstagramFloat'
import { PublicFooter } from '@/components/layout/PublicFooter'
import { ReloadToTop } from '@/components/layout/ReloadToTop'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { WhatsAppFloat } from '@/components/layout/WhatsAppFloat'
import { MetaPixel } from '@/components/seo/MetaPixel'
import { getProcedures, getSedes } from '@/lib/public-data'
import './landing.css'

export default async function SiteLayout({ children }: LayoutProps<'/'>) {
  const [sedes, procedures] = await Promise.all([getSedes(), getProcedures()])
  const menu = procedures.map(({ slug, name, category }) => ({ slug, name, category }))
  return (
    <>
      <ReloadToTop />
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:px-4 focus:py-2"
      >
        Saltar al contenido
      </a>
      <SiteHeader procedures={menu} />
      <main id="contenido" className="public-content flex-1">
        {children}
      </main>
      <PublicFooter sedes={sedes} />
      <InstagramFloat />
      <WhatsAppFloat whatsapp={sedes[0]?.whatsapp ?? ''} />
      <MetaPixel />
    </>
  )
}
