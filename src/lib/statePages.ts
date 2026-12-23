// =============================================================================
// State Page Content
// =============================================================================
// Turns the program data into the text on each /states/... page. Nothing here is
// written by hand per state, so pages stay correct when the data changes.
// =============================================================================

import type { VPP } from '../types/vpp'
import { exampleBattery, formatMoney, yearlyEarnings } from './earnings.ts'
import { sortByValue } from './programs.ts'
import { getAllStates, getStateName } from './zipToState.ts'

export interface StatePage {
  code: string
  name: string
  slug: string
  /** Best paying first. Closed programs are left out. */
  programs: VPP[]
  open: VPP[]
  lastChecked: string // YYYY-MM-DD, the newest check among its programs
}

export const stateSlug = (code: string) => getStateName(code).toLowerCase().replaceAll(' ', '-')

/** Every state with an open or upcoming program, A to Z. */
export function getStatePages(allPrograms: VPP[]): StatePage[] {
  return getAllStates()
    .flatMap(({ code, name }) => {
      const programs = sortByValue(
        allPrograms.filter((p) => p.states_available.includes(code) && p.status !== 'closed'),
        undefined,
        code,
      )
      if (programs.length === 0) return []
      return [
        {
          code,
          name,
          slug: stateSlug(code),
          programs,
          open: programs.filter((p) => p.status === 'open'),
          lastChecked: programs.map((p) => p.last_checked).sort().at(-1)!,
        },
      ]
    })
    .sort((a, b) => a.name.localeCompare(b.name))
}

const pay = (vpp: VPP, code: string) => yearlyEarnings(vpp, exampleBattery(vpp).spec, code)

export function yearlyText(vpp: VPP, code: string): string {
  if (vpp.status !== 'open') return 'Not started yet'
  const amount = pay(vpp, code)
  if (amount) return `${formatMoney(amount)}${vpp.time_limit ? '*' : ''}`
  if (vpp.program_model === 'install') return 'Fixed electricity rate instead'
  return vpp.upfront ? 'No yearly payments' : 'Not published'
}

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/** The short answer at the top of the page. */
export function stateSummary({ code, name, open, programs }: StatePage): string {
  if (open.length === 0) {
    const [first] = programs
    return `We know of no home battery program open for enrollment in ${name} yet. On the way: ${first.name}. ${first.status_note ?? ''}`.trim()
  }
  const single = open.length === 1
  const intro = `We list ${count(open.length, 'open program')} in ${name} that ${single ? 'uses' : 'use'} home batteries to support the grid.`
  const outro = `${single ? 'Whether' : 'Which one'} you can join depends on your electric utility.`
  const paid = open.filter((vpp) => pay(vpp, code))
  if (paid.length === 0) return `${intro} We found no published yearly payment. ${outro}`

  const best = paid[0]
  const amount = formatMoney(pay(best, code)!)
  const money = amount.startsWith('Up to') ? amount.toLowerCase() : `about ${amount}`
  const basis = `based on ${exampleBattery(best).label}`
  const payText =
    paid.length > 1
      ? `The highest published pay is ${money} a year from ${best.name}, ${basis}.`
      : `${best.name} pays ${money} a year, ${basis}.`
  const limit = best.time_limit
    ? ` ${best.time_limit.text}${best.time_limit.extension ? ` (${best.time_limit.extension})` : ''}.`
    : ''
  return `${intro} ${payText}${limit} ${outro}`
}

export function stateFaq(page: StatePage): { question: string; answer: string }[] {
  const { name, open, programs } = page
  const list = (items: VPP[]) => items.map((p) => p.name).join(', ')
  const faq = [
    {
      question: `Can I get paid for my home battery in ${name}?`,
      answer: stateSummary(page),
    },
  ]
  if (open.length === 0) return faq

  const noSolar = open.filter((p) => !p.solar_required)
  faq.push({
    question: `Do I need solar panels to join a program in ${name}?`,
    answer:
      noSolar.length === open.length
        ? `None of the open programs we list in ${name} says that solar is required.`
        : noSolar.length === 0
          ? `Yes. ${open.length === 1 ? 'The open program' : 'Every open program'} we list in ${name} needs solar panels.`
          : `It depends. These need solar panels: ${list(open.filter((p) => p.solar_required))}. The other open programs we list do not say that solar is required.`,
  })

  const newOnly = open.filter((p) => p.buyer_only)
  if (newOnly.length > 0) {
    faq.push({
      question: `Can I join in ${name} if I already have a battery?`,
      answer:
        newOnly.length === open.length
          ? `Not at the moment. ${list(newOnly)} only ${newOnly.length === 1 ? 'takes' : 'take'} newly installed batteries.`
          : `Yes, but not everywhere. ${list(newOnly)} only ${newOnly.length === 1 ? 'takes' : 'take'} newly installed batteries.`,
    })
  }

  faq.push({
    question: `Who can join the programs in ${name}?`,
    answer: programs.map((p) => `${p.name}: ${p.territory.replace(/\.$/, '')}.`).join(' '),
  })
  return faq
}
