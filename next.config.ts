import type { NextConfig } from 'next'

const config: NextConfig = {
  experimental: {
    optimizePackageImports: ['framer-motion', 'lucide-react'],
  },
  
}
module.exports = {
  allowedDevOrigins: ['10.46.241.53'],
}
export default config