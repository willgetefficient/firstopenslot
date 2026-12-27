import type { Faq } from "@/lib/locations";
import { extraGuides } from "@/lib/guides-extra";

export type ServicePage = {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  summary: string;
  sections: { heading: string; body: string[] }[];
  faqs: Faq[];
  related: { href: string; label: string }[];
};

export type GuidePage = {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  quickAnswer: string;
  summary: string;
  sections: { heading: string; body: string[]; bullets?: string[] }[];
  faqs: Faq[];
  related: { href: string; label: string }[];
};

export const HOME_FAQS: Faq[] = [
  {
    question: "Are you part of Texas DPS?",
    answer:
      "No. First Open Slot is an independent appointment concierge. We are not affiliated with the Texas Department of Public Safety. Official rules, fees, and appointment inventory belong to DPS.",
  },
  {
    question: "How do you communicate?",
    answer:
      "By SMS text. We text you when a matching slot opens. You reply with the quick DPS one-time verification code so we can lock the appointment in your name.",
  },
  {
    question: "When do I pay the $39?",
    answer:
      "Only after the appointment is confirmed. Submitting a request does not charge you. If we cannot confirm a slot, you do not owe the concierge fee.",
  },
  {
    question: "Do you hold appointments and resell them?",
    answer:
      "No. We do not hoard slots. We monitor availability for the offices and dates you chose, then book the appointment in your name after you relay the verification code.",
  },
  {
    question: "Do you need my Social Security number on the website form?",
    answer:
      "No. The public form does not ask for SSN digits or other sensitive DPS identity numbers. If a booking requires those details, we ask for them securely only when we are ready to book.",
  },
  {
    question: "What if I already have a far-out appointment?",
    answer:
      "Tell us in the notes. We can watch for an earlier cancellation at the offices you choose. DPS rules on rescheduling still apply, and we confirm the plan with you by text before changing anything.",
  },
];

export const services: ServicePage[] = [
  {
    slug: "texas-dps-road-test-appointment",
    title: "Texas DPS road test appointment, sooner",
    metaTitle: "Texas DPS Road Test Appointment Sooner | Teen Driving Test",
    metaDescription:
      "Need a Texas DPS road test appointment sooner? First Open Slot watches cancellations for teen driving tests and adult skills tests, texts you, and books the slot in your name. $39 only after confirmation.",
    eyebrow: "Road tests",
    summary:
      "A Texas DPS road test is often the appointment that sits furthest out. We watch the offices you choose, text you when a cancellation matches your dates, and lock the skills test in the driver’s name.",
    sections: [
      {
        heading: "Why road tests are the hard appointment",
        body: [
          "A skills test needs an examiner, a time block, and a customer who arrives with a qualifying vehicle. That makes road-test inventory smaller than a simple license pickup. In Dallas, Houston, Austin, and San Antonio, families commonly see calendars that run weeks ahead.",
          "Teen driving test appointments are especially tight before summer and before school breaks. Adults who need a license for a job start date hit the same wall.",
        ],
      },
      {
        heading: "How the SMS lock-the-slot flow works",
        body: [
          "Step 1: Pick the road test, your offices, and your date window. Step 2: We watch for cancellations and text you when a slot opens. Step 3: Reply by text with your quick DPS one-time verification code so we can lock it in. Step 4: You pay $39 only once the appointment is confirmed.",
          "The appointment is in the driver’s name. We do not hold a stack of tests to resell.",
        ],
      },
      {
        heading: "What to have ready before we text you",
        body: [
          "A short-notice road test only helps if the driver can pass the vehicle inspection and show the right certificates. Have the learner license, the Impact Texas certificate dated within 90 days, driver-education proof if the driver is under 25, insurance, and a registered vehicle with two plates ready before you ask us to watch the calendar.",
          "Parents booking for a teen should also have the parent-signed application items DPS requires. The checklist guide walks through the list.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can you find a teen driving test appointment in Texas sooner?",
        answer:
          "We cannot create DPS inventory. We can watch the offices you choose and text you when a cancellation opens a road test inside your date window. You decide whether to lock it.",
      },
      {
        question: "Who receives the text, the teen or the parent?",
        answer:
          "The mobile number on the request. A parent can submit the form and receive the texts. The appointment itself is booked in the teen’s name.",
      },
      {
        question: "Do you guarantee a road test this week?",
        answer:
          "No. Availability depends on DPS cancellations. We tell you the typical wait range for your metro and we only charge if an appointment is confirmed.",
      },
    ],
    related: [
      { href: "/texas-dps/guides/texas-dps-road-test-checklist", label: "Road test checklist" },
      { href: "/texas-dps/guides/texas-teen-road-test-appointment-sooner", label: "Teen road test sooner" },
      { href: "/texas-dps/guides/how-to-get-a-faster-texas-dps-appointment", label: "Faster appointment guide" },
      { href: "/texas-dps/locations", label: "Texas office pages" },
    ],
  },
  {
    slug: "first-time-texas-driver-license",
    title: "First-time Texas driver license appointments",
    metaTitle: "First Time Texas Driver License Appointment | Out-of-State Transfer",
    metaDescription:
      "Book a first-time Texas driver license or out-of-state license transfer appointment with an SMS concierge. We watch DPS openings, text you, and charge $39 only after the slot is confirmed.",
    eyebrow: "First licenses and transfers",
    summary:
      "A first Texas driver license, a teen permit, or an out-of-state transfer all start with a DPS appointment. We watch the offices you can reach and text you when a usable opening appears.",
    sections: [
      {
        heading: "First-time licenses",
        body: [
          "Adults getting a first Texas license still need an appointment for the office visit. Ages 18 through 24 generally need a six-hour adult driver education course unless an exception applies. Ages 25 and older do not have that driver-education requirement, but they still need identity, residency, and lawful-presence documents.",
          "If a skills test is required, treat the road-test checklist as part of the same plan. A license appointment and a road-test appointment are not always the same slot.",
        ],
      },
      {
        heading: "Out-of-state license transfers",
        body: [
          "New Texas residents surrendering a valid out-of-state license use the DPS scheduler like everyone else. The office visit still needs proof of identity, Texas residency, and lawful presence. New residents who own vehicles also need Texas registration and insurance for those vehicles.",
          "Transfer appointments bunch up when leases turn over. If you just moved to Houston, Dallas, Austin, or San Antonio, list the offices you can reach in the first two weeks, not only the closest pin on the map.",
        ],
      },
      {
        heading: "Teen permits",
        body: [
          "A teen permit appointment is the first office visit, not the road test. The learner still needs the documents DPS lists for a minor, including parent or guardian involvement. After the holding period and driver education, the road test is a separate appointment.",
          "Tell us which step you are on. Watching for a permit opening is a different search from watching for a skills test.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can you help with an out-of-state license transfer in Texas?",
        answer:
          "Yes. Choose Out-of-State Transfer, pick your metro and offices, and we watch for an appointment. You still bring the documents DPS requires to the office.",
      },
      {
        question: "Do I pay DPS fees to First Open Slot?",
        answer:
          "No. DPS application and testing fees are paid to DPS. Our fee is a separate flat $39, due only after we confirm your appointment.",
      },
      {
        question: "Will the form ask for my Social Security number?",
        answer:
          "Not on the public intake form. We collect only what we need to start watching. Booking details that DPS requires are requested securely when we are ready to lock a slot.",
      },
    ],
    related: [
      { href: "/texas-dps/road-test", label: "Road test appointments" },
      { href: "/texas-dps/guides/first-time-adult-texas-driver-license-appointment", label: "First-time adult license guide" },
      { href: "/texas-dps/guides/moving-to-texas-out-of-state-license-transfer", label: "Out-of-state transfer guide" },
      { href: "/texas-dps/book", label: "Start a request" },
    ],
  },
];

export const guides: GuidePage[] = [
  {
    slug: "how-to-get-a-faster-texas-dps-appointment",
    title: "How to get a faster Texas DPS appointment",
    metaTitle: "How to Get a Faster Texas DPS Appointment | Cancellations and Mega Centers",
    metaDescription:
      "A practical guide to faster Texas DPS appointments: morning cancellations, which Mega Centers release slots, documents to prepare, and when an SMS concierge saves weeks.",
    quickAnswer:
      "Texas DPS lets you schedule appointments up to six months ahead, but the near dates disappear first. A faster appointment usually comes from cancellations, a wider office list, and documents that are already ready.",
    summary:
      "Texas DPS posts appointments up to six months ahead, and the near dates disappear. A faster appointment usually comes from cancellations, a wider office list, and documents that are already ready.",
    sections: [
      {
        heading: "Start with the official scheduler, then widen the search",
        body: [
          "The official place to schedule is the Texas DPS appointment system linked from dps.texas.gov. If your local office is missing, DPS says that usually means no appointments are open there. The next closest office may still have dates.",
          "Mega Centers exist because the big metros need more capacity. They are still appointment-only. A Mega Center is often the right second choice when a neighborhood office shows nothing for a month.",
        ],
        bullets: [
          "Dallas: Dallas-South, Garland, and Carrollton Mega Centers, plus Plano for a closer standard office.",
          "Houston: Houston North and Gessner are different Mega Centers. Spring and Rosenberg are the usual alternates.",
          "Austin and Round Rock: Pflugerville is the Mega Center.",
          "San Antonio: Leon Valley is the Mega Center.",
          "Fort Worth: the Brentwood Stair Road Mega Center, especially while Hurst is listed as closed.",
        ],
      },
      {
        heading: "Same-day and morning drops",
        body: [
          "DPS has said most offices release a limited number of additional appointments during the day, including some same-day openings. Those appointments fill quickly. Checking once in the evening is how people miss them.",
          "Morning is when many cancellations become visible and when a customer can still rearrange a workday. If you can accept a weekday morning, say so. A slot you cannot attend does not help.",
        ],
      },
      {
        heading: "Documents decide whether a sooner slot is usable",
        body: [
          "A cancellation two days out is useless if the residency packet is incomplete or the road-test certificate expired. Prepare the DPS document list before you hunt for dates.",
          "For a skills test, the Impact Texas certificate must be dated within 90 days. The driving-test payment, if already made, is also time-limited. Read the current DPS road-test page before you accept a short-notice appointment.",
        ],
      },
      {
        heading: "When a concierge saves weeks",
        body: [
          "Watching several office calendars during the workday is the part most people cannot do. A concierge is useful when the official calendar is weeks out, you can accept more than one office, and you can reply to a text quickly.",
          "It is not useful if you need a walk-in, a guaranteed date, or a government office. First Open Slot is independent of DPS, books in your name, and charges $39 only after the appointment is confirmed.",
        ],
      },
    ],
    faqs: [
      {
        question: "How far ahead can I book a Texas DPS appointment?",
        answer:
          "DPS says appointments may be scheduled up to six months in advance. A far-out date is easy to find. A date inside the next two weeks is the scarce one.",
      },
      {
        question: "Should I refresh the scheduler all day?",
        answer:
          "You can, and some people catch cancellations that way. If you cannot watch during the day, an SMS concierge can watch the offices you chose and text you when a match appears.",
      },
    ],
    related: [
      { href: "/texas-dps/guides/texas-dps-same-day-cancellation-appointments", label: "Same-day cancellations" },
      { href: "/texas-dps/guides/texas-dps-mega-center-walk-in", label: "Mega Center walk-in rules" },
      { href: "/texas-dps/guides/texas-dps-road-test-checklist", label: "Road test checklist" },
      { href: "/texas-dps/locations", label: "Metro and office pages" },
      { href: "/texas-dps/book", label: "Ask us to watch" },
    ],
  },
  {
    slug: "texas-dps-road-test-checklist",
    title: "Texas DPS road test checklist for parents and teens",
    metaTitle: "Texas DPS Road Test Checklist | ITTD, Insurance, and Parent Forms",
    metaDescription:
      "Parent and teen checklist for a Texas DPS road test: ITTD certificate, learner license, insurance, vehicle inspection items, and the forms to have ready before the appointment.",
    quickAnswer:
      "A Texas teen road test needs a learner license, an ITTD certificate dated within 90 days, driver-education proof, insurance, and a vehicle that can pass the DPS inspection. A sooner appointment only counts if the teen and the vehicle are already ready.",
    summary:
      "A sooner road-test appointment only counts if the teen and the vehicle are ready. Use this checklist before you accept a date.",
    sections: [
      {
        heading: "Certificates and licenses",
        body: [
          "Texas requires an Impact Texas Drivers certificate before a skills test. Teens use Impact Texas Teen Drivers. DPS says the certificate must be dated within 90 days of the driving test. Print it or keep it on a phone you can show.",
        ],
        bullets: [
          "Texas learner license, or an approved identity document if the learner license was lost.",
          "ITTD certificate for teens, or the adult ITD certificate when that is the applicable course.",
          "Driver education certificate if the driver is under 25: DE-964, parent-taught documentation, or the adult course certificate, depending on the path.",
          "Road-test fee or the receipt if it was already paid. DPS says that payment is good for 90 days.",
        ],
      },
      {
        heading: "Vehicle inspection items",
        body: [
          "The examiner inspects the vehicle before the drive. A failed inspection ends the appointment.",
        ],
        bullets: [
          "Current registration.",
          "Two license plates, front and rear.",
          "Doors that open from inside and outside.",
          "Working lights, horn, mirrors, seat belts, and other safety items DPS lists on the drive-test preparation page.",
          "Proof of current liability insurance. The driver cannot be listed as an excluded driver.",
        ],
      },
      {
        heading: "Parent and teen paperwork",
        body: [
          "A minor’s application needs a parent or guardian. Do not discover a missing signature in the parking lot.",
        ],
        bullets: [
          "Parent or guardian identification, if DPS requires it for the application you are completing.",
          "Any school or driver-education paperwork your teen’s program told you to bring.",
          "A plan for who drives the teen to the office. Only the applicant rides with the examiner.",
        ],
      },
      {
        heading: "Rental cars",
        body: [
          "A rental can be used only if the teen or adult is an authorized driver, the rental company allows driving tests, and liability insurance covers the vehicle. Confirm that before you book a short-notice test around a rental.",
        ],
      },
    ],
    faqs: [
      {
        question: "How long is an ITTD certificate valid for the road test?",
        answer:
          "DPS says the Impact Texas certificate must be dated within 90 days of the skills test. If the appointment slips, check the date again before you go.",
      },
      {
        question: "Can a parent ride along on the road test?",
        answer:
          "No. DPS says no additional passengers are allowed in the vehicle during the driving test.",
      },
    ],
    related: [
      { href: "/texas-dps/road-test", label: "Road test concierge" },
      { href: "/texas-dps/guides/texas-dps-road-test-documents-vehicle-requirements", label: "Exact documents and vehicle rules" },
      { href: "/texas-dps/guides/texas-teen-road-test-appointment-sooner", label: "Teen road test sooner" },
      { href: "/texas-dps/guides/how-to-get-a-faster-texas-dps-appointment", label: "Faster appointment guide" },
      { href: "/texas-dps/book", label: "Watch for a road test" },
    ],
  },
  ...extraGuides,
];

export function getService(slug: string): ServicePage | undefined {
  return services.find((service) => service.slug === slug);
}

export function getGuide(slug: string): GuidePage | undefined {
  return guides.find((guide) => guide.slug === slug);
}
