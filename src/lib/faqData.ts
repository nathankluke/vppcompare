// =============================================================================
// FAQ Data
// =============================================================================
// Questions and answers about Virtual Power Plants.
// Used by the FAQSection component on the homepage. Numbers, names and lists
// come from src/lib/siteFacts.ts, so don't type them in here.
// =============================================================================

import { listText, siteFacts } from './siteFacts'

const facts = siteFacts
const dollars = (n: number) => `$${n.toLocaleString('en-US')}`

export interface FAQItem {
  question: string
  answer: string
}

export const faqItems: FAQItem[] = [
  {
    question: 'What is a Virtual Power Plant (VPP)?',
    answer:
      'A Virtual Power Plant connects thousands of home batteries into a single network. When the electricity grid needs extra power — like during a heat wave — your battery sends energy back to the grid. In return, you get paid. Think of it like Airbnb for your battery: your battery "rents out" its stored energy when demand is high.',
  },
  {
    question: 'How much money can I earn from a VPP?',
    answer:
      `On average about ${dollars(facts.average)} a year, across the ${facts.programCount} open programs that publish their pay. That is usually for one Powerwall 3. Programs range from about ${dollars(facts.lowestPay)} to ${dollars(facts.highestPay)} a year. Examples are ${facts.payExamples}. Some programs also pay a one-time amount when you install a new battery. Your own earnings depend on your battery and how many events are called.`,
  },
  {
    question: 'Do I need a specific battery to join a VPP?',
    answer:
      `Each program supports specific battery brands. ${facts.topBrand} is the most widely supported, and some programs also work with ${listText(facts.otherBrands, 'or')} batteries. Choose your battery above to see which programs support it.`,
  },
  {
    question: 'Will my battery run out during a VPP event?',
    answer:
      'No. VPP programs always keep a reserve in your battery (usually 20–30%) so you still have backup power. You can also set your own preferences in most programs — for example, keeping 50% reserve if you want extra protection.',
  },
  {
    question: 'Do I need solar panels to join a VPP?',
    answer:
      `Usually not. Of the ${facts.openCount} open programs we list, ${facts.solarRequiredCount} require solar panels. The others don’t say that solar is required, and a battery can also charge from the grid. Check each program’s requirements in our comparison.`,
  },
  {
    question: 'Is joining a VPP free?',
    answer:
      `Most programs are free to join. You just need a compatible battery already installed. Others provide the battery themselves and charge a monthly fee${facts.installerNames.length > 0 ? `, such as ${listText(facts.installerNames)}` : ''}.`,
  },
  {
    question: 'How often does my battery get dispatched?',
    answer:
      'It depends on grid conditions. In most areas, VPP events happen a few times per month during peak demand (hot summer days, cold winter evenings). Each event typically lasts 1–4 hours. You\'ll usually get a notification before it happens.',
  },
  {
    question: 'Which states have VPP programs?',
    answer:
      `We list open programs in ${facts.placeNames.length} places: ${facts.placeNames.join(', ')}. Most are limited to one utility’s customers, so check who can join. Our US Map page shows the programs in each state.`,
  },
  {
    question: 'What is the best home battery to buy for a VPP?',
    answer:
      `It depends on your budget and which programs you can join. The ${facts.topBattery} works with the most programs we list. Alternatives include the ${listText(facts.otherBatteries)}. Use "I Need a Battery" above to see which ones work with programs in your state.`,
  },
  {
    question: 'Is there still a 30% federal tax credit for home batteries?',
    answer:
      'Not for new purchases. The Residential Clean Energy Credit (Section 25D) ended for spending after December 31, 2025, and a battery installed in 2026 or later does not qualify. If you installed one earlier, you may still be able to carry forward unused credit. Our estimates do not include any federal tax credit. State and utility rebates may still apply. Please check your own situation with a tax professional.',
  },
  {
    question: 'How fast will a home battery pay for itself?',
    answer:
      'From VPP payments alone, usually ten years or more, and often longer than the battery\'s warranty. Payback is quickest where programs pay well or offer large rebates, and where storing your own solar power saves a lot on your bill. Enter your zip code under "I Need a Battery" to see a best-to-worst range. Many people also value backup power, which these estimates leave out.',
  },
  {
    question: 'What is the difference between upfront payments and yearly earnings?',
    answer:
      'Upfront payments are one-time amounts for installing a new battery, often based on its power or size. Yearly earnings are what you get for taking part, either as a fixed amount or based on how much power your battery delivers. If you already own a battery, you usually only get the yearly earnings.',
  },
  {
    question: 'What is interconnection and why do I need it for my solar or battery system?',
    answer:
      'Interconnection is the process of officially connecting your solar panels or battery system to the local utility grid. It involves two main steps: getting Permission to Install (your installer submits engineering plans and documentation to the utility for approval) and Permission to Operate, or PTO (the utility verifies the installation, programs your meter, and gives you the green light to generate and export power). Interconnection is required because the grid is a carefully balanced system — your utility needs to confirm your equipment is safe, won\'t overload the grid, and meets local electrical codes. It also enables net metering so you can earn credits for excess energy. The process typically takes 3–6 weeks and costs $0–$200 (often included in your install price). Details vary by state and utility, so your installer will handle the paperwork. Systems connected without proper utility approval can be immediately disabled. If you\'re joining a VPP program that requires a new battery installation, interconnection is part of the setup process.',
  },
]
