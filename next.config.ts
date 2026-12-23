import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    // Avisos de actualización de Next.js: sólo las de seguridad.
    agentUpgrade: 'security'
  }
}

export default nextConfig
