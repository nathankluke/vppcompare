// =============================================================================
// Service Area Note
// =============================================================================
// Says which electric utility we matched to the visitor's zip code. Many zips
// are split between utilities, so it asks people to check their bill then.
// =============================================================================

import { TEXAS_CHOICE, utilityNames, ZipLookup } from '@/lib/serviceArea'
import { getStateName } from '@/lib/zipToState'

interface ServiceAreaNoteProps {
  zip: string
  state: string
  lookup: ZipLookup
}

export default function ServiceAreaNote({ zip, state, lookup }: ServiceAreaNoteProps) {
  const names = utilityNames(lookup)
  const total = lookup.utilities?.size ?? 0

  let text: string
  if (!lookup.exact) {
    text = `We couldn’t find the exact electric utility for ${zip}. Please check who can join each program.`
  } else if (lookup.utilities?.has(TEXAS_CHOICE)) {
    text = names.length
      ? `Homes in ${zip} may choose their electricity company or belong to ${names.join(' or ')}. Check your bill to see which applies.`
      : `Homes in ${zip} can usually choose their electricity company.`
  } else if (names.length === 0) {
    text = `No utility program we know of covers ${zip} in ${getStateName(state)}.`
  } else if (total > 1) {
    text = `${zip} is served by more than one utility, including ${names.join(' and ')}. Check your bill to see which one is yours.`
  } else {
    text = `Your electric utility in ${zip} is ${names[0]}.`
  }

  return <p className="text-sm text-slate-600 text-center">{text}</p>
}
