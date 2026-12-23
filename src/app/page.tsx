// =============================================================================
// Homepage — src/app/page.tsx
// =============================================================================
// The main landing page for VPPcompare. Structure:
//   1. Hero — catchy headline + trust stats
//   2. Why VPPs Matter — explains the importance (Octopus Energy-inspired)
//   3. Ownership Toggle → Interactive form + filtered results (two paths)
//   4. How It Works — three simple steps
//   5. FAQ — frequently asked questions accordion
//
// Program and battery data comes from src/data, so this page is built once and
// served as a static page.
// =============================================================================

import HeroSection from '@/components/home/HeroSection'
import WhyVPPSection from '@/components/home/WhyVPPSection'
import HomeInteractiveSection from '@/components/home/HomeInteractiveSection'
import FAQSection from '@/components/home/FAQSection'
import JsonLd from '@/components/seo/JsonLd'
import { programs } from '@/data/programs'
import { batteries } from '@/data/batteries'
import { openStates } from '@/lib/programs'

export default function HomePage() {
  const openPlaces = openStates(programs)
  openPlaces.delete('PR') // Named separately in the hero
  const openPrograms = programs.filter((vpp) => vpp.status === 'open')

  return (
    <div>
      {/* Structured data for Google rich results */}
      <JsonLd />

      {/* ================================================================
          SECTION 1: Hero
          ================================================================ */}
      <HeroSection vppCount={openPrograms.length} stateCount={openPlaces.size} />

      {/* ================================================================
          SECTION 2: Why VPPs Matter
          ================================================================ */}
      <WhyVPPSection />

      {/* ================================================================
          SECTION 3: Interactive Form + Filtered VPP Results (Two Paths)
          ================================================================ */}
      <HomeInteractiveSection vpps={programs} batteries={batteries} />

      {/* ================================================================
          SECTION 4: How It Works (compact)
          ================================================================ */}
      <section className="py-10 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-slate-800 mb-8">
            How It Works
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4">
              <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-lg font-bold">1</div>
              <h3 className="text-base font-semibold text-slate-800 mb-1">Tell Us Your Setup</h3>
              <p className="text-sm text-slate-500">Enter your zip code, battery brand, and solar info.</p>
            </div>
            <div className="text-center p-4">
              <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-lg font-bold">2</div>
              <h3 className="text-base font-semibold text-slate-800 mb-1">Compare Programs</h3>
              <p className="text-sm text-slate-500">See VPP earnings, rebates, and compatible batteries in your area.</p>
            </div>
            <div className="text-center p-4">
              <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-lg font-bold">3</div>
              <h3 className="text-base font-semibold text-slate-800 mb-1">Estimate Your Payback</h3>
              <p className="text-sm text-slate-500">See a best-to-worst range for how long a battery takes to pay for itself.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 5: FAQ
          ================================================================ */}
      <FAQSection />
    </div>
  )
}
