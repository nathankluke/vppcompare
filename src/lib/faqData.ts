// =============================================================================
// FAQ Data
// =============================================================================
// Questions and answers about Virtual Power Plants.
// Used by the FAQSection component on the homepage.
// =============================================================================

import { programs } from '@/data/programs'
import { averageYearlyEarnings } from './earnings'
import { openStates } from './programs'
import { getStateName } from './zipToState'

const { average, programCount } = averageYearlyEarnings(programs)
const stateNames = [...openStates(programs)].map(getStateName).sort()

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
      `On average about $${average.toLocaleString('en-US')} a year, across the ${programCount} open programs that publish their pay. That is for one Powerwall 3, and programs range from under $100 to about $1,000. For example, ConnectedSolutions in Massachusetts works out to about $800–$1,000, SMUD in Sacramento pays $440, and Xcel Energy in Colorado pays $100 for five years. Some programs also pay a one-time amount when you install a new battery. Your own earnings depend on your battery and how many events are called.`,
  },
  {
    question: 'Do I need a specific battery to join a VPP?',
    answer:
      'Each VPP program supports specific battery brands. Tesla Powerwall is the most widely supported, but many programs also work with Enphase, Sonnen, SolarEdge, Generac, and Franklin batteries. Use our filter above to check which programs support your battery.',
  },
  {
    question: 'Will my battery run out during a VPP event?',
    answer:
      'No. VPP programs always keep a reserve in your battery (usually 20–30%) so you still have backup power. You can also set your own preferences in most programs — for example, keeping 50% reserve if you want extra protection.',
  },
  {
    question: 'Do I need solar panels to join a VPP?',
    answer:
      'Not always. Some VPP programs require solar panels (since they help recharge your battery), but others work with standalone batteries that charge from the grid during off-peak hours. Check each program\'s requirements in our comparison.',
  },
  {
    question: 'Is joining a VPP free?',
    answer:
      'Most VPP programs are free to join — you just need a compatible battery already installed. Some companies, like Base Power in Texas, install and own the battery for you and charge an installation fee plus a monthly fee.',
  },
  {
    question: 'How often does my battery get dispatched?',
    answer:
      'It depends on grid conditions. In most areas, VPP events happen a few times per month during peak demand (hot summer days, cold winter evenings). Each event typically lasts 1–4 hours. You\'ll usually get a notification before it happens.',
  },
  {
    question: 'Which states have VPP programs?',
    answer:
      `We list open programs in ${stateNames.length} places: ${stateNames.join(', ')}. Most are limited to one utility’s customers, so check who can join. Our US Map page shows the programs in each state.`,
  },
  {
    question: 'What is the best home battery to buy for a VPP?',
    answer:
      'It depends on your budget and which programs you can join. The Tesla Powerwall 3 (13.5 kWh, roughly $11,500–$15,400 installed) works with the most programs. Alternatives include the Enphase IQ 5P (5 kWh, roughly $5,500–$7,500), the Enphase IQ 10T (10 kWh, roughly $7,800–$10,000) and the Sonnen Core+ (10 kWh, roughly $12,000–$16,000). Use "I Need a Battery" above to see which ones work with programs in your state.',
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
      'Upfront payments are one-time amounts for installing a new battery, like Xcel Energy\'s $250 per kW (up to $5,000) in Colorado. Yearly earnings are what you get for taking part, either as a fixed amount or based on how much power your battery delivers. If you already own a battery, you usually only get the yearly earnings.',
  },
  {
    question: 'What is interconnection and why do I need it for my solar or battery system?',
    answer:
      'Interconnection is the process of officially connecting your solar panels or battery system to the local utility grid. It involves two main steps: getting Permission to Install (your installer submits engineering plans and documentation to the utility for approval) and Permission to Operate, or PTO (the utility verifies the installation, programs your meter, and gives you the green light to generate and export power). Interconnection is required because the grid is a carefully balanced system — your utility needs to confirm your equipment is safe, won\'t overload the grid, and meets local electrical codes. It also enables net metering so you can earn credits for excess energy. The process typically takes 3–6 weeks and costs $0–$200 (often included in your install price). Details vary by state and utility, so your installer will handle the paperwork. Systems connected without proper utility approval can be immediately disabled. If you\'re joining a VPP program that requires a new battery installation, interconnection is part of the setup process.',
  },
]
