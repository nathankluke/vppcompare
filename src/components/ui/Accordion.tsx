// =============================================================================
// Accordion Component
// =============================================================================
// An expandable/collapsible item used for FAQ sections.
// Click the question to reveal/hide the answer with a smooth animation.
//
// Usage:
//   <Accordion question="How does it work?" answer="It works like magic." />
// =============================================================================

'use client'

import { useState } from 'react'

interface AccordionProps {
  question: string
  answer: string
}

export default function Accordion({ question, answer }: AccordionProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
      {/* Clickable header — toggles open/closed */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between px-6 py-4 text-left
                   text-slate-800 font-medium hover:bg-slate-50
                   transition-colors duration-200 cursor-pointer"
      >
        <span className="pr-4">{question}</span>
        {/* Arrow that rotates when open */}
        <span
          className={`text-slate-400 transform transition-transform duration-300
                      flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`}
        >
          ▼
        </span>
      </button>

      {/* Answer panel. The grid row grows to fit, so long answers never get cut off */}
      <div
        className={`grid transition-all duration-300 ease-in-out
                    ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div className="overflow-hidden" inert={!isOpen}>
          <p className="px-6 pb-4 text-slate-600 leading-relaxed">{answer}</p>
        </div>
      </div>
    </div>
  )
}
