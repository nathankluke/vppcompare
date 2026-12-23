// =============================================================================
// US Map Page — src/app/map/page.tsx
// =============================================================================
// Interactive US map showing which states have VPP programs.
// Click a state to see the VPP providers available there.
// =============================================================================

import type { Metadata } from 'next'
import Link from 'next/link'
import { programs } from '@/data/programs'
import MapPageClient from '@/components/map/MapPageClient'

export const metadata: Metadata = {
  title: 'VPP Programs by State — Interactive US Map',
  description: 'Interactive map showing Virtual Power Plant programs available in each US state. Click your state to see which VPP providers operate in your area.',
  alternates: { canonical: '/map' },
}

export default function MapPage() {
  return (
    <div>
      {/* Page Header */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 text-white py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl md:text-4xl font-extrabold mb-4">
            VPP Programs Across the US
          </h1>
          <p className="text-blue-200 max-w-2xl mx-auto">
            Click on a state to see which Virtual Power Plant programs are
            available in your area. Blue states have active VPP programs.
          </p>
        </div>
      </section>

      {/* Interactive Map + State Results */}
      <MapPageClient vpps={programs} />

      <p className="text-center pb-12">
        <Link href="/states" className="text-blue-800 underline font-medium">
          See all programs as a list by state
        </Link>
      </p>
    </div>
  )
}
