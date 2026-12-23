'use client'
import { usePathname } from 'next/navigation'
import { HomeMasthead, type MenuProcedure } from './HomeMasthead'

export function SiteHeader({ procedures }: { procedures: MenuProcedure[] }) {
  const pathname = usePathname()
  return <HomeMasthead key={pathname} procedures={procedures} />
}
