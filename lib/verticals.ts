import { metros as texasMetros, officesForMetro, type Faq } from "@/lib/locations";

export const VERTICAL_IDS = ["texas-dps", "global-entry", "florida-dhsmv", "new-jersey-mvc"] as const;
export type VerticalId = (typeof VERTICAL_IDS)[number];

export type VerticalOffice = {
  slug: string;
  name: string;
  shortName: string;
};

export type VerticalMetro = {
  slug: string;
  name: string;
  offices: VerticalOffice[];
};

export type VerticalSeoPage = {
  slug: string;
  name: string;
  metroSlug: string;
  officeSlug: string;
  title: string;
  description: string;
  eyebrow: string;
  summary: string;
  localAngle: string;
  waitLabel: string;
  tips: string[];
  faqs: Faq[];
};

export type VerticalAppointmentType = {
  id: string;
  label: string;
};

export type Vertical = {
  id: VerticalId;
  name: string;
  shortName: string;
  path: string;
  bookPath: string;
  statementSuffix: string;
  agency: string;
  disclaimer: string;
  appointmentNoun: string;
  codeNoun: string;
  appointmentTypes: VerticalAppointmentType[];
  metros: VerticalMetro[];
  seoPages: VerticalSeoPage[];
  hubTitle: string;
  hubDescription: string;
  hubEyebrow: string;
  hubHeadline: string;
  hubBody: string;
  bookTitle: string;
  bookDescription: string;
  bookHeadline: string;
  bookBody: string;
  faqs: Faq[];
  feeDollars: number;
  payWhenLabel: string;
  alertModel: boolean;
};

function office(slug: string, name: string, shortName = name): VerticalOffice {
  return { slug, name, shortName };
}

function seoPage(input: VerticalSeoPage): VerticalSeoPage {
  return input;
}

const TEXAS_TYPES: VerticalAppointmentType[] = [
  { id: "road-test", label: "Road test" },
  { id: "first-time-license", label: "First-time driver license" },
  { id: "teen-permit", label: "Teen permit" },
  { id: "out-of-state-transfer", label: "Out-of-state transfer" },
];

const texasVertical: Vertical = {
  id: "texas-dps",
  name: "Texas DPS",
  shortName: "Texas DPS",
  path: "/texas-dps",
  bookPath: "/texas-dps/book",
  statementSuffix: "TX DPS",
  agency: "Texas Department of Public Safety",
  disclaimer:
    "First Open Slot is an independent appointment concierge. We are not affiliated with, endorsed by, or operated by the Texas Department of Public Safety or any government agency.",
  appointmentNoun: "DPS appointment",
  codeNoun: "DPS one-time verification code",
  appointmentTypes: TEXAS_TYPES,
  metros: texasMetros.map((metro) => ({
    slug: metro.slug,
    name: metro.name,
    offices:
      metro.slug === "el-paso"
        ? [office("el-paso-any", "Any El Paso DPS office")]
        : officesForMetro(metro.slug).map((item) => office(item.slug, item.name, item.shortName)),
  })),
  seoPages: [],
  hubTitle: "Texas DPS Appointments | Road Tests and First-Time Licenses",
  hubDescription:
    "Lock a sooner Texas DPS appointment by SMS. First Open Slot watches cancellations for road tests, first-time licenses, teen permits, and transfers. $39 only after confirmation.",
  hubEyebrow: "Texas DPS appointments, by text",
  hubHeadline: "We watch for the cancellation. You get the slot.",
  hubBody:
    "Road tests, first-time licenses, teen permits, and out-of-state transfers often sit weeks out. First Open Slot monitors the offices you choose and texts you when a matching appointment opens.",
  bookTitle: "Book a Texas DPS Appointment by Text",
  bookDescription:
    "Submit a First Open Slot request for a Texas DPS road test, first license, teen permit, or out-of-state transfer. We text you when a slot opens. $39 only after confirmation.",
  bookHeadline: "Book My DPS Slot",
  bookBody:
    "We communicate by text. Pick offices and dates, and we will SMS you when a cancellation matches. Reply with the DPS one-time verification code so we can lock the appointment in your name.",
  faqs: [],
  feeDollars: 39,
  payWhenLabel: "On confirm",
  alertModel: false,
};

const GLOBAL_ENTRY_PAGES: VerticalSeoPage[] = [
  seoPage({
    slug: "newark-ewr",
    name: "Newark Liberty (EWR)",
    metroSlug: "newark-ewr",
    officeSlug: "newark-ewr",
    title: "Newark EWR Global Entry and NEXUS Interview Alerts",
    description:
      "Get a text when a Global Entry or NEXUS interview opens at Newark Liberty. $29 alert fee for 90 days. You book the interview yourself in your Trusted Traveler account.",
    eyebrow: "EWR enrollment center",
    summary:
      "Newark Liberty is one of the busiest Trusted Traveler enrollment centers on the East Coast. After CBP grants conditional approval, interview slots at EWR often sit weeks out, and cancellations disappear quickly.",
    localAngle:
      "Travelers from Newark, Jersey City, Hoboken, and northern New Jersey often start at EWR because it is the closest enrollment center. First Open Slot monitors CBP enrollment-center availability and texts you the moment a matching interview opens, with a direct link. You book it yourself in your own Trusted Traveler account.",
    waitLabel: "Interview calendars often run several weeks out after conditional approval",
    tips: [
      "Conditional approval is required before interview alerts can start.",
      "Bring your passport and the documents listed in your TTP approval notice.",
      "If you can travel, include both EWR and JFK so a cancellation at either New York-area center can trigger a text.",
    ],
    faqs: [
      {
        question: "Do I need conditional approval before Newark interview alerts?",
        answer:
          "Yes. CBP must conditionally approve the Trusted Traveler application before an interview can be scheduled. First Open Slot monitors openings after that approval. We do not file the CBP application, sign in, or book the interview for you.",
      },
      {
        question: "Is First Open Slot affiliated with CBP at Newark?",
        answer:
          "No. First Open Slot is an independent alert service. Enrollment, interviews, and membership decisions belong to U.S. Customs and Border Protection.",
      },
    ],
  }),
  seoPage({
    slug: "jfk-new-york",
    name: "JFK New York",
    metroSlug: "jfk-new-york",
    officeSlug: "jfk-new-york",
    title: "JFK Global Entry Interview Alerts",
    description:
      "Get a text when a Global Entry interview opens at John F. Kennedy International Airport. $29 for 90 days of alerts. You book it yourself.",
    eyebrow: "JFK enrollment center",
    summary:
      "JFK is the other major New York enrollment center for Global Entry interviews. Conditionally approved applicants often find the next available interview weeks away, especially around holiday travel peaks.",
    localAngle:
      "Queens, Brooklyn, and Long Island applicants frequently prefer JFK. Pairing JFK with Newark gives a cancellation watch across both airports. When a matching interview opens, we text a direct link and you book it in your own Trusted Traveler account.",
    waitLabel: "New York interview waits are commonly measured in weeks, not days",
    tips: [
      "Confirm the enrollment center address in your TTP account before you travel.",
      "Arrive with the passport used on the application.",
      "Keep your phone nearby so you can open the booking link we text you.",
    ],
    faqs: [
      {
        question: "Can I interview at JFK if I live in New Jersey?",
        answer:
          "Yes, if JFK has an opening you can attend. First Open Slot watches the enrollment centers you choose. CBP still conducts the interview and decides membership.",
      },
      {
        question: "Does First Open Slot sell JFK interview slots?",
        answer:
          "No. We never hoard or resell appointments. We text you when a matching interview opens, and you book it yourself in your Trusted Traveler account.",
      },
    ],
  }),
  seoPage({
    slug: "dallas-dfw",
    name: "Dallas-Fort Worth (DFW)",
    metroSlug: "dallas-dfw",
    officeSlug: "dallas-dfw",
    title: "DFW Global Entry Interview Alerts",
    description:
      "Get a text when a Global Entry interview opens at Dallas-Fort Worth International Airport. $29 alert fee for 90 days. You book the interview yourself.",
    eyebrow: "DFW enrollment center",
    summary:
      "DFW serves North Texas Trusted Traveler applicants. After conditional approval, interview inventory can stay tight because Dallas, Fort Worth, and connecting passengers all compete for the same calendar.",
    localAngle:
      "Applicants in Dallas, Fort Worth, Plano, and Arlington often start at DFW. A cancellation watch is useful because interview openings can appear and vanish the same day. We text the opening; you book it in your own TTP account.",
    waitLabel: "North Texas interview waits often stretch across several weeks",
    tips: [
      "Have your own Trusted Traveler login ready so you can book the interview when we text the link.",
      "Bring the passport and residency documents listed in your approval notice.",
      "Confirm current enrollment-center hours on the official TTP site before you travel.",
    ],
    faqs: [
      {
        question: "When can First Open Slot watch for a DFW interview?",
        answer:
          "After CBP marks the application conditionally approved. We do not monitor interviews before that status appears in the Trusted Traveler Programs account, and we do not take the $29 fee before then.",
      },
      {
        question: "Is the $29 fee charged when I submit a DFW request?",
        answer:
          "Yes. The $29 alert fee is paid upfront and covers 90 days of texts or until you book, whichever comes first. If no matching DFW-area slot appears in 90 days, the fee is refunded in full.",
      },
    ],
  }),
  seoPage({
    slug: "houston-iah",
    name: "Houston Bush (IAH)",
    metroSlug: "houston-iah",
    officeSlug: "houston-iah",
    title: "IAH Houston Global Entry Interview Alerts",
    description:
      "Get a text when a Global Entry interview opens at George Bush Intercontinental Airport. $29 for 90 days. You book it yourself in TTP.",
    eyebrow: "IAH enrollment center",
    summary:
      "Houston Bush Intercontinental is the main Global Entry enrollment center for the Houston metro. Conditionally approved applicants often report multi-week waits for a first interview opening.",
    localAngle:
      "Houston, The Woodlands, Sugar Land, and Pasadena travelers commonly choose IAH. Pairing IAH with another Texas enrollment center is useful only if you can actually attend that interview. We text a direct booking link; you complete the reservation yourself.",
    waitLabel: "Houston interview calendars often sit several weeks out",
    tips: [
      "Use the same legal name and passport that appear on the TTP application.",
      "Check the enrollment center location inside the airport before interview day.",
      "Open the text promptly when a cancellation matches your date window.",
    ],
    faqs: [
      {
        question: "Does First Open Slot conduct the Houston interview?",
        answer:
          "No. CBP officers conduct Global Entry interviews. We monitor openings and text you a direct link. You book the official interview yourself in your Trusted Traveler account.",
      },
      {
        question: "Are NEXUS interviews available at IAH?",
        answer:
          "NEXUS interview locations depend on the program rules in your TTP account. Choose the enrollment centers your approval notice allows. NEXUS applicants should also note the April 1, 2027 CBSA two-year interview deadline where it applies.",
      },
    ],
  }),
  seoPage({
    slug: "los-angeles-lax",
    name: "Los Angeles (LAX)",
    metroSlug: "los-angeles-lax",
    officeSlug: "los-angeles-lax",
    title: "LAX Global Entry Interview Alerts",
    description:
      "Get a text when a Global Entry interview opens at Los Angeles International Airport. Independent alerts, $29 for 90 days. You book it yourself.",
    eyebrow: "LAX enrollment center",
    summary:
      "LAX is one of the highest-demand Global Entry enrollment centers in the country. After conditional approval, interview slots can remain scarce for weeks.",
    localAngle:
      "Los Angeles, Santa Monica, Long Beach, and Orange County applicants often compete for the same LAX calendar. A text when a cancellation appears is more practical than watching the scheduler by hand. You book the interview yourself with the link we send.",
    waitLabel: "LAX interview waits are frequently several weeks after conditional approval",
    tips: [
      "Allow extra airport time for parking and the enrollment center location.",
      "Bring every document listed in the conditional approval notice.",
      "If you can travel, consider whether another enrollment center is realistic for you.",
    ],
    faqs: [
      {
        question: "How long is the wait for a Global Entry interview at LAX?",
        answer:
          "Applicants commonly report waits of several weeks. Same-week openings do appear when someone cancels. Those are the slots we watch for and text you about.",
      },
      {
        question: "Is First Open Slot part of CBP at LAX?",
        answer:
          "No. We are an independent alert service and are not affiliated with U.S. Customs and Border Protection or DHS.",
      },
    ],
  }),
  seoPage({
    slug: "chicago-ord",
    name: "Chicago O'Hare (ORD)",
    metroSlug: "chicago-ord",
    officeSlug: "chicago-ord",
    title: "ORD Chicago Global Entry Interview Alerts",
    description:
      "Get a text when a Global Entry interview opens at Chicago O'Hare. $29 alert fee for 90 days. You book the interview yourself.",
    eyebrow: "ORD enrollment center",
    summary:
      "O'Hare is the primary Chicago enrollment center for Global Entry interviews. Conditionally approved applicants across the metro often see the next opening weeks out.",
    localAngle:
      "Chicago, Evanston, Oak Park, and suburban travelers frequently start at ORD. Cancellation inventory is the realistic path to a sooner interview. We text the opening with a direct link; you book it in your own Trusted Traveler account.",
    waitLabel: "Chicago interview calendars often run several weeks out",
    tips: [
      "Confirm the enrollment center hours in your TTP account.",
      "Bring your passport and any additional documents CBP listed.",
      "Keep SMS available so you can open a matching cancellation quickly.",
    ],
    faqs: [
      {
        question: "Does First Open Slot book a Chicago interview in my name?",
        answer:
          "No. We text you when a matching interview opens. You sign in to your own Trusted Traveler account and book it. CBP conducts the interview.",
      },
      {
        question: "Do I pay CBP fees to First Open Slot?",
        answer:
          "No. The Trusted Traveler application fee is paid to CBP. Our $29 alert fee is separate, paid upfront, and refunded in full if no matching slot appears in 90 days.",
      },
    ],
  }),
  seoPage({
    slug: "miami-mia",
    name: "Miami (MIA)",
    metroSlug: "miami-mia",
    officeSlug: "miami-mia",
    title: "MIA Global Entry Interview Alerts",
    description:
      "Get a text when a Global Entry or NEXUS interview opens at Miami International Airport. $29 for 90 days. You book it yourself.",
    eyebrow: "MIA enrollment center",
    summary:
      "Miami International is a high-demand enrollment center for Global Entry and related Trusted Traveler interviews. Conditional approval often comes before a usable interview date.",
    localAngle:
      "Miami, Miami Beach, Hialeah, and Fort Lauderdale travelers frequently look at MIA first. Interview cancellations are the practical way to move a date forward. We text you the opening; you book it in your own TTP account.",
    waitLabel: "South Florida interview waits often last several weeks",
    tips: [
      "Wait for conditional approval before starting alerts.",
      "Bring the passport used on the application.",
      "Confirm the enrollment center location at MIA before you travel.",
    ],
    faqs: [
      {
        question: "Can I get NEXUS interview alerts for Miami?",
        answer:
          "If your TTP account allows a NEXUS interview at an enrollment center you can attend, choose that program and those centers. NEXUS applicants should also note the April 1, 2027 CBSA two-year interview deadline where it applies.",
      },
      {
        question: "Is the Miami alert service affiliated with CBP?",
        answer:
          "No. First Open Slot is independent and is not affiliated with U.S. Customs and Border Protection or DHS.",
      },
    ],
  }),
  seoPage({
    slug: "san-francisco-sfo",
    name: "San Francisco (SFO)",
    metroSlug: "san-francisco-sfo",
    officeSlug: "san-francisco-sfo",
    title: "SFO Global Entry Interview Alerts",
    description:
      "Get a text when a Global Entry interview opens at San Francisco International Airport. $29 for 90 days of alerts. You book it yourself.",
    eyebrow: "SFO enrollment center",
    summary:
      "SFO serves Bay Area Trusted Traveler applicants. After conditional approval, interview openings can be limited, and cancellations are often claimed quickly.",
    localAngle:
      "San Francisco, Oakland, San Jose, and Peninsula applicants commonly start at SFO. A cancellation watch is useful because the next posted interview can be weeks away. We text a direct link; you book it yourself.",
    waitLabel: "Bay Area interview calendars often sit several weeks out",
    tips: [
      "Have your own TTP login available when a slot opens.",
      "Bring the documents listed in the conditional approval notice.",
      "Confirm airport access and enrollment-center hours before interview day.",
    ],
    faqs: [
      {
        question: "When should I submit an SFO interview alert request?",
        answer:
          "After CBP grants conditional approval. We cannot start paid alerts before the official TTP account allows scheduling.",
      },
      {
        question: "Does First Open Slot guarantee a sooner SFO interview?",
        answer:
          "No. A sooner interview depends on cancellations and on your ability to book the opening we text you. If no matching slot appears in 90 days, the $29 fee is refunded in full.",
      },
    ],
  }),
  seoPage({
    slug: "atlanta-atl",
    name: "Atlanta (ATL)",
    metroSlug: "atlanta-atl",
    officeSlug: "atlanta-atl",
    title: "ATL Global Entry Interview Alerts",
    description:
      "Get a text when a Global Entry interview opens at Hartsfield-Jackson Atlanta International Airport. $29 for 90 days. You book it yourself.",
    eyebrow: "ATL enrollment center",
    summary:
      "Atlanta is a major Southeast enrollment center for Global Entry interviews. Conditionally approved applicants often find the calendar booked out for weeks.",
    localAngle:
      "Atlanta, Sandy Springs, Marietta, and nearby suburbs frequently compete for ATL interview inventory. Watching cancellations is the realistic way to find a sooner opening. We text the match; you book it in your own Trusted Traveler account.",
    waitLabel: "Atlanta interview waits are commonly several weeks after approval",
    tips: [
      "Wait for conditional approval in TTP before alerts start.",
      "Bring your passport and supporting documents.",
      "Open the text quickly when we send a matching cancellation.",
    ],
    faqs: [
      {
        question: "Can I use First Open Slot for an Atlanta NEXUS interview?",
        answer:
          "If your TTP account allows a NEXUS interview at an enrollment center you can attend, we can watch that location. CBP still decides eligibility and membership. Note the April 1, 2027 CBSA two-year interview deadline where it applies.",
      },
      {
        question: "Is First Open Slot affiliated with the Atlanta airport or CBP?",
        answer:
          "No. We are an independent alert service and are not affiliated with CBP, DHS, or the airport.",
      },
    ],
  }),
  seoPage({
    slug: "washington-iad",
    name: "Washington Dulles (IAD)",
    metroSlug: "washington-iad",
    officeSlug: "washington-iad",
    title: "IAD Dulles Global Entry Interview Alerts",
    description:
      "Get a text when a Global Entry interview opens at Washington Dulles International Airport. Independent alerts, $29 for 90 days. You book it yourself.",
    eyebrow: "IAD enrollment center",
    summary:
      "Dulles is a key enrollment center for Washington-area Global Entry interviews. After conditional approval, interview dates can remain weeks out.",
    localAngle:
      "Northern Virginia, DC, and Maryland applicants often start at IAD. Pairing Dulles with another enrollment center only helps if you can attend that interview. We text a direct link when a match opens; you book it yourself.",
    waitLabel: "DC-area interview calendars often run several weeks out",
    tips: [
      "Confirm the Dulles enrollment center location before you travel.",
      "Bring the passport and documents listed in your approval notice.",
      "Keep your phone nearby for the slot alert and booking link.",
    ],
    faqs: [
      {
        question: "Do I need conditional approval for Dulles interview alerts?",
        answer:
          "Yes. CBP must conditionally approve the application before an interview can be scheduled in the Trusted Traveler Programs system.",
      },
      {
        question: "Does First Open Slot sell Dulles interview appointments?",
        answer:
          "No. We never hoard or resell slots. We text you when a matching interview opens, and you book it yourself in your Trusted Traveler account.",
      },
    ],
  }),
];

const FLORIDA_PAGES: VerticalSeoPage[] = [
  seoPage({
    slug: "miami-dade",
    name: "Miami-Dade",
    metroSlug: "miami-dade",
    officeSlug: "miami-dade-downtown",
    title: "Miami-Dade FLHSMV Road Test and REAL ID Appointments",
    description:
      "Watch for a sooner Miami-Dade driver license, road test, or REAL ID appointment. Independent concierge, $39 only after confirmation.",
    eyebrow: "Miami-Dade driver license offices",
    summary:
      "Miami-Dade driver license and tax collector offices handle road tests, first-time licenses, REAL ID, and renewals. High-demand calendars often sit weeks out, and cancellations are claimed quickly.",
    localAngle:
      "Miami, Hialeah, Kendall, and Miami Beach customers often need more than one office on the watch list. A text when any matching cancellation appears is more useful than refreshing one office calendar.",
    waitLabel: "Miami-Dade waits for road tests and REAL ID are often several weeks",
    tips: [
      "Bring the identity, Social Security, and residency documents FLHSMV lists for your transaction.",
      "For a road test, confirm the vehicle insurance and registration rules before the appointment.",
      "Pair downtown Miami with Hialeah or Kendall if you can travel.",
    ],
    faqs: [
      {
        question: "Does First Open Slot book Miami-Dade appointments in my name?",
        answer:
          "Yes. We watch the offices you choose, text you when a cancellation matches, and book the official appointment in your name after you confirm.",
      },
      {
        question: "Is First Open Slot affiliated with FLHSMV or the Miami-Dade tax collector?",
        answer:
          "No. We are an independent concierge and are not affiliated with FLHSMV or county tax collectors.",
      },
    ],
  }),
  seoPage({
    slug: "broward-fort-lauderdale",
    name: "Broward / Fort Lauderdale",
    metroSlug: "broward-fort-lauderdale",
    officeSlug: "fort-lauderdale",
    title: "Broward and Fort Lauderdale REAL ID and Road Test Appointments",
    description:
      "Watch for a sooner Broward County driver license, road test, or REAL ID appointment. $39 only after the appointment is confirmed.",
    eyebrow: "Broward driver license offices",
    summary:
      "Broward County offices in Fort Lauderdale and nearby cities handle REAL ID, renewals, first-time licenses, and road tests. Appointment inventory is often tight across the county.",
    localAngle:
      "Fort Lauderdale, Hollywood, and Pembroke Pines customers frequently compete for the same nearby calendars. Watching more than one Broward office improves the chance of a usable cancellation.",
    waitLabel: "Broward waits for REAL ID and road tests often last several weeks",
    tips: [
      "Check whether your transaction is handled by FLHSMV or the county tax collector.",
      "Bring original documents, not photocopies, unless the office says otherwise.",
      "Keep your phone nearby after you submit a request.",
    ],
    faqs: [
      {
        question: "Can I watch both Fort Lauderdale and Pembroke Pines?",
        answer:
          "Yes. Choose up to three offices on the booking form. We text you when a cancellation matches any selected office and date window.",
      },
      {
        question: "When is the $39 fee charged for a Broward appointment?",
        answer:
          "Only after the appointment is confirmed in your name. $0 is charged when you submit the request.",
      },
    ],
  }),
  seoPage({
    slug: "palm-beach",
    name: "Palm Beach",
    metroSlug: "palm-beach",
    officeSlug: "west-palm-beach",
    title: "Palm Beach County REAL ID and Driver License Appointments",
    description:
      "Watch for a sooner Palm Beach County road test, REAL ID, or driver license appointment. Independent SMS concierge.",
    eyebrow: "Palm Beach driver license offices",
    summary:
      "Palm Beach County tax collector and FLHSMV offices handle REAL ID, renewals, and road tests. Popular West Palm Beach and Boca Raton calendars often fill weeks ahead.",
    localAngle:
      "West Palm Beach, Boca Raton, and Boynton Beach customers often need a multi-office watch because a single office calendar can stay booked out.",
    waitLabel: "Palm Beach waits for REAL ID and first-time licenses often run several weeks",
    tips: [
      "Confirm which Palm Beach office handles road tests versus renewals.",
      "Bring REAL ID documents if you want a compliant credential.",
      "Reply promptly when a matching cancellation is texted.",
    ],
    faqs: [
      {
        question: "Does First Open Slot issue Florida licenses?",
        answer:
          "No. FLHSMV and county tax collectors issue credentials and administer road tests. We only help you lock an official appointment.",
      },
      {
        question: "Are wait times on this page live Palm Beach data?",
        answer:
          "No. They are typical estimates. Actual openings depend on cancellations at the offices you choose.",
      },
    ],
  }),
  seoPage({
    slug: "orlando-orange-county",
    name: "Orlando / Orange County",
    metroSlug: "orlando-orange-county",
    officeSlug: "orlando-east",
    title: "Orlando REAL ID, Road Test, and Driver License Appointments",
    description:
      "Watch for a sooner Orlando or Orange County driver license appointment. $39 concierge fee only after confirmation.",
    eyebrow: "Orange County driver license offices",
    summary:
      "Orlando and Orange County offices handle REAL ID, first-time licenses, renewals, and road tests. High visitor and resident demand keeps many calendars tight.",
    localAngle:
      "Orlando, Winter Park, and nearby Orange County customers often need more than one office on the watch list. Cancellations are the practical path to a sooner appointment.",
    waitLabel: "Orlando waits for road tests and REAL ID often last several weeks",
    tips: [
      "Confirm the office address before you travel.",
      "Bring road-test vehicle documents if you are testing.",
      "Pair two Orange County offices if you can travel within the metro.",
    ],
    faqs: [
      {
        question: "Can First Open Slot watch Orlando road-test openings?",
        answer:
          "Yes. Choose the road-test appointment type and the offices you can attend. We text you when a matching cancellation appears.",
      },
      {
        question: "Is First Open Slot affiliated with the Orange County tax collector?",
        answer:
          "No. We are independent and are not affiliated with FLHSMV or county tax collectors.",
      },
    ],
  }),
  seoPage({
    slug: "tampa-hillsborough",
    name: "Tampa / Hillsborough",
    metroSlug: "tampa-hillsborough",
    officeSlug: "tampa",
    title: "Tampa and Hillsborough REAL ID and Road Test Appointments",
    description:
      "Watch for a sooner Tampa or Hillsborough driver license, REAL ID, or road test appointment. $39 only after confirmation.",
    eyebrow: "Hillsborough driver license offices",
    summary:
      "Tampa and Hillsborough offices handle REAL ID, renewals, first-time licenses, and road tests. High-demand calendars often sit weeks out.",
    localAngle:
      "Tampa, Brandon, and nearby Hillsborough customers frequently compete for the same appointment inventory. A multi-office watch is useful when one calendar is full.",
    waitLabel: "Tampa waits for REAL ID and road tests often run several weeks",
    tips: [
      "Bring the documents FLHSMV lists for your transaction.",
      "Confirm whether your office handles road tests.",
      "Keep SMS available so you can accept a cancellation quickly.",
    ],
    faqs: [
      {
        question: "When do I pay the $39 fee for a Tampa appointment?",
        answer:
          "Only after the appointment is confirmed in your name. Saving a payment method today charges $0.",
      },
      {
        question: "Does First Open Slot resell Tampa appointment slots?",
        answer:
          "No. We never hoard or resell slots. The appointment is booked in your name.",
      },
    ],
  }),
];

const NJ_PAGES: VerticalSeoPage[] = [
  ["lodi", "Lodi", "Bergen County", "Lodi is a high-demand NJMVC agency for REAL ID, permits, and license transactions in Bergen County."],
  ["wayne", "Wayne", "Passaic County", "Wayne serves Passaic County and nearby North Jersey customers who need REAL ID, permits, or road-test scheduling."],
  ["newark", "Newark", "Essex County", "Newark is one of the busiest NJMVC licensing centers, with heavy demand for REAL ID and first-time credentials."],
  ["bayonne", "Bayonne", "Hudson County", "Bayonne serves Hudson County customers who often find REAL ID and road-test calendars booked out."],
  ["edison", "Edison", "Middlesex County", "Edison is a major central Jersey agency for REAL ID, transfers, and road-test related appointments."],
  ["eatontown", "Eatontown", "Monmouth County", "Eatontown serves Monmouth County customers looking for REAL ID, permits, and road-test appointments."],
  ["rahway", "Rahway", "Union County", "Rahway is a busy Union County agency where REAL ID and road-test openings can disappear quickly."],
  ["bakers-basin", "Bakers Basin", "Mercer County", "Bakers Basin in Lawrence Township is a key Mercer County road-test and licensing site."],
].map(([slug, name, county, summary]) =>
  seoPage({
    slug,
    name,
    metroSlug: slug,
    officeSlug: slug,
    title: `${name} NJ MVC Appointments | REAL ID and Road Tests`,
    description: `Watch for a sooner ${name} NJMVC appointment for REAL ID, a road test, permit, or transfer. $39 only after confirmation.`,
    eyebrow: `${county} NJMVC agency`,
    summary: `${summary} Cancellations are the realistic way to find a sooner opening.`,
    localAngle: `${name} customers often compete with nearby towns for the same agency calendar. First Open Slot watches the agencies you choose and texts you when a matching cancellation appears. We never hoard or resell NJMVC slots.`,
    waitLabel: `${name} waits for REAL ID and road tests often run several weeks`,
    tips: [
      "Bring the 6 Point ID documents NJMVC lists for your transaction.",
      "Confirm whether your visit is a licensing appointment or a road test.",
      "If you can travel, add a nearby agency so more cancellations can match.",
    ],
    faqs: [
      {
        question: `How does First Open Slot help with a ${name} NJMVC appointment?`,
        answer:
          "We watch the agencies and dates you choose, text you when a cancellation matches, and book the official appointment in your name after you confirm.",
      },
      {
        question: `Is First Open Slot affiliated with NJMVC at ${name}?`,
        answer:
          "No. We are an independent concierge and are not affiliated with the New Jersey Motor Vehicle Commission.",
      },
    ],
  }),
);

function metrosFromPages(pages: VerticalSeoPage[], extraOffices: Record<string, VerticalOffice[]> = {}): VerticalMetro[] {
  return pages.map((page) => ({
    slug: page.metroSlug,
    name: page.name,
    offices: extraOffices[page.metroSlug] ?? [office(page.officeSlug, page.name)],
  }));
}

export const VERTICALS: Record<VerticalId, Vertical> = {
  "texas-dps": texasVertical,
  "global-entry": {
    id: "global-entry",
    name: "Global Entry & NEXUS",
    shortName: "Global Entry",
    path: "/global-entry",
    bookPath: "/global-entry/book",
    statementSuffix: "GLOBAL ENT",
    agency: "U.S. Customs and Border Protection / DHS",
    disclaimer:
      "First Open Slot is an independent appointment concierge. We are not affiliated with, endorsed by, or operated by U.S. Customs and Border Protection, the Department of Homeland Security, or any government agency.",
    appointmentNoun: "Trusted Traveler interview",
    codeNoun: "verification code",
    appointmentTypes: [
      { id: "global-entry-interview", label: "Global Entry" },
      { id: "nexus-interview", label: "NEXUS" },
    ],
    metros: metrosFromPages(GLOBAL_ENTRY_PAGES),
    seoPages: GLOBAL_ENTRY_PAGES,
    hubTitle: "Global Entry and NEXUS Interview Alerts",
    hubDescription:
      "Get a text when a Global Entry or NEXUS interview opens at the CBP enrollment centers you choose. $29 alert fee for 90 days. You book the interview yourself. Not affiliated with CBP or DHS.",
    hubEyebrow: "Trusted Traveler interview alerts, by text",
    hubHeadline: "We text you the opening. You book it yourself.",
    hubBody:
      "CBP Trusted Traveler Programs usually grant conditional approval first. After that, interview calendars at popular enrollment centers often sit weeks out. First Open Slot monitors those centers and texts you the moment a matching interview opens, with a direct link. You sign in to your own Trusted Traveler account and book it. We never collect Login.gov or TTP credentials.",
    bookTitle: "Get Global Entry or NEXUS Interview Alerts",
    bookDescription:
      "Pay a $29 alert fee for 90 days of Global Entry or NEXUS interview texts. Requires conditional approval. You book the interview yourself in your Trusted Traveler account.",
    bookHeadline: "Start interview alerts",
    bookBody:
      "Conditional approval is required. Choose Global Entry or NEXUS, pick enrollment centers and dates, then pay the $29 alert fee. We text you when a matching interview opens. You book it yourself. If no matching slot appears in 90 days, the fee is refunded in full.",
    faqs: [
      {
        question: "How do Global Entry and NEXUS interview alerts work?",
        answer:
          "After CBP conditionally approves the application, we monitor the enrollment centers and date window you choose. When a matching interview opens, we text you with a direct link. You book it yourself in your own Trusted Traveler Programs account. We do not sign in or book for you.",
      },
      {
        question: "When is the $29 fee charged?",
        answer:
          "The $29 alert fee is paid upfront through Stripe Checkout. It covers 90 days of text alerts or until you book, whichever comes first. If no slot matching your chosen centers and date window appears in 90 days, the fee is refunded in full. The CBP application fee is separate.",
      },
      {
        question: "Do I need conditional approval first?",
        answer:
          "Yes. We can only send interview alerts after CBP marks the Global Entry or NEXUS application conditionally approved. If you are not approved yet, finish that step in your Trusted Traveler account before paying.",
      },
      {
        question: "Is there a NEXUS interview deadline?",
        answer:
          "CBSA has a two-year NEXUS interview deadline of April 1, 2027 for certain pending interviews. Confirm the current rule in your Trusted Traveler account. Alerts can help you catch an opening before that date, but you still book the interview yourself.",
      },
      {
        question: "Is First Open Slot affiliated with CBP or DHS?",
        answer:
          "No. First Open Slot is an independent alert service. We are not affiliated with U.S. Customs and Border Protection or the Department of Homeland Security. We never ask for your Login.gov password.",
      },
    ],
    feeDollars: 29,
    payWhenLabel: "Upfront",
    alertModel: true,
  },
  "florida-dhsmv": {
    id: "florida-dhsmv",
    name: "Florida DHSMV",
    shortName: "Florida DHSMV",
    path: "/florida-dhsmv",
    bookPath: "/florida-dhsmv/book",
    statementSuffix: "FL DHSMV",
    agency: "FLHSMV and county tax collectors",
    disclaimer:
      "First Open Slot is an independent appointment concierge. We are not affiliated with, endorsed by, or operated by FLHSMV, the Florida Department of Highway Safety and Motor Vehicles, or any county tax collector.",
    appointmentNoun: "Florida DHSMV appointment",
    codeNoun: "verification code",
    appointmentTypes: [
      { id: "fl-road-test", label: "Florida road test" },
      { id: "fl-first-time-dl", label: "First-time Florida driver license" },
      { id: "fl-real-id", label: "Florida REAL ID" },
      { id: "fl-dl-renewal", label: "Florida license renewal" },
    ],
    metros: [
      {
        slug: "miami-dade",
        name: "Miami-Dade",
        offices: [
          office("miami-dade-downtown", "Miami-Dade Downtown", "Downtown Miami"),
          office("miami-dade-hialeah", "Hialeah", "Hialeah"),
          office("miami-dade-kendall", "Kendall", "Kendall"),
        ],
      },
      {
        slug: "broward-fort-lauderdale",
        name: "Broward / Fort Lauderdale",
        offices: [
          office("fort-lauderdale", "Fort Lauderdale", "Fort Lauderdale"),
          office("pembroke-pines", "Pembroke Pines", "Pembroke Pines"),
          office("hollywood-fl", "Hollywood", "Hollywood"),
        ],
      },
      {
        slug: "palm-beach",
        name: "Palm Beach",
        offices: [
          office("west-palm-beach", "West Palm Beach", "West Palm Beach"),
          office("boca-raton", "Boca Raton", "Boca Raton"),
        ],
      },
      {
        slug: "orlando-orange-county",
        name: "Orlando / Orange County",
        offices: [
          office("orlando-east", "Orlando East", "Orlando East"),
          office("orlando-south", "Orlando South", "Orlando South"),
        ],
      },
      {
        slug: "tampa-hillsborough",
        name: "Tampa / Hillsborough",
        offices: [
          office("tampa", "Tampa", "Tampa"),
          office("brandon", "Brandon", "Brandon"),
        ],
      },
    ],
    seoPages: FLORIDA_PAGES,
    hubTitle: "Florida DHSMV Road Tests and REAL ID Appointments",
    hubDescription:
      "Watch for a sooner FLHSMV or tax collector appointment for a road test, first license, REAL ID, or renewal in South and Central Florida. $39 only after confirmation.",
    hubEyebrow: "Florida driver license appointments, by text",
    hubHeadline: "South and Central Florida calendars fill fast.",
    hubBody:
      "FLHSMV and county tax collector offices across Miami-Dade, Broward, Palm Beach, Orlando, and Tampa often book weeks out for road tests and REAL ID. First Open Slot watches the offices you choose and texts you when a cancellation matches.",
    bookTitle: "Book a Florida DHSMV Appointment Watch",
    bookDescription:
      "Submit a First Open Slot request for a Florida road test, first-time license, REAL ID, or renewal. We text you when a slot opens. $39 only after confirmation.",
    bookHeadline: "Watch for my Florida appointment",
    bookBody:
      "Pick a metro, offices, and dates. We SMS you when a cancellation matches. The appointment is booked in your name. $39 only after it is confirmed.",
    feeDollars: 39,
    payWhenLabel: "On confirm",
    alertModel: false,
    faqs: [
      {
        question: "Which Florida offices does First Open Slot watch?",
        answer:
          "We watch the Miami-Dade, Broward, Palm Beach, Orlando, and Tampa offices you select. FLHSMV and county tax collectors still run the appointment systems.",
      },
      {
        question: "When is the $39 fee charged?",
        answer:
          "Only after the appointment is confirmed in your name. $0 is charged today. State and county fees are separate.",
      },
      {
        question: "Is First Open Slot affiliated with FLHSMV?",
        answer:
          "No. We are an independent concierge and are not affiliated with FLHSMV or county tax collectors.",
      },
    ],
  },
  "new-jersey-mvc": {
    id: "new-jersey-mvc",
    name: "New Jersey MVC",
    shortName: "New Jersey MVC",
    path: "/new-jersey-mvc",
    bookPath: "/new-jersey-mvc/book",
    statementSuffix: "NJ MVC",
    agency: "New Jersey Motor Vehicle Commission",
    disclaimer:
      "First Open Slot is an independent appointment concierge. We are not affiliated with, endorsed by, or operated by the New Jersey Motor Vehicle Commission or any government agency.",
    appointmentNoun: "NJ MVC appointment",
    codeNoun: "verification code",
    appointmentTypes: [
      { id: "nj-real-id", label: "New Jersey REAL ID" },
      { id: "nj-road-test", label: "New Jersey road test" },
      { id: "nj-initial-permit", label: "Initial permit" },
      { id: "nj-out-of-state-transfer", label: "Out-of-state transfer" },
    ],
    metros: NJ_PAGES.map((page) => ({
      slug: page.metroSlug,
      name: page.name,
      offices: [office(page.officeSlug, `${page.name} NJMVC`, page.name)],
    })),
    seoPages: NJ_PAGES,
    hubTitle: "New Jersey MVC Road Tests and REAL ID Appointments",
    hubDescription:
      "Watch for a sooner NJMVC appointment for REAL ID, a road test, initial permit, or out-of-state transfer. $39 only after confirmation. Not affiliated with NJMVC.",
    hubEyebrow: "New Jersey MVC appointments, by text",
    hubHeadline: "NJMVC calendars at busy agencies fill fast.",
    hubBody:
      "NJMVC licensing centers and road-test sites such as Lodi, Wayne, Newark, Bayonne, Edison, Eatontown, Rahway, and Bakers Basin often book weeks out. First Open Slot watches the agencies you choose and texts you when a cancellation matches.",
    bookTitle: "Book a New Jersey MVC Appointment Watch",
    bookDescription:
      "Submit a First Open Slot request for a New Jersey REAL ID, road test, initial permit, or out-of-state transfer. We text you when a slot opens. $39 only after confirmation.",
    bookHeadline: "Watch for my NJMVC appointment",
    bookBody:
      "Pick agencies and dates. We SMS you when a cancellation matches. The appointment is booked in your name. $39 only after it is confirmed.",
    feeDollars: 39,
    payWhenLabel: "On confirm",
    alertModel: false,
    faqs: [
      {
        question: "Which NJMVC agencies can I watch?",
        answer:
          "You can watch Lodi, Wayne, Newark, Bayonne, Edison, Eatontown, Rahway, and Bakers Basin. Choose up to three agencies on the booking form.",
      },
      {
        question: "When is the $39 fee charged?",
        answer:
          "Only after the appointment is confirmed in your name. Saving a payment method today charges $0. NJMVC fees are separate.",
      },
      {
        question: "Is First Open Slot affiliated with NJMVC?",
        answer:
          "No. We are an independent concierge and are not affiliated with the New Jersey Motor Vehicle Commission.",
      },
    ],
  },
};

export function isVerticalId(value: string): value is VerticalId {
  return (VERTICAL_IDS as readonly string[]).includes(value);
}

export function getVertical(id: string | null | undefined): Vertical {
  if (id && isVerticalId(id)) return VERTICALS[id];
  return VERTICALS["texas-dps"];
}

export function verticalFromAppointmentType(appointmentType: string | null | undefined): Vertical {
  if (!appointmentType) return VERTICALS["texas-dps"];
  for (const vertical of Object.values(VERTICALS)) {
    if (vertical.appointmentTypes.some((type) => type.id === appointmentType)) return vertical;
  }
  return VERTICALS["texas-dps"];
}

export function appointmentTypeLabel(appointmentType: string): string {
  for (const vertical of Object.values(VERTICALS)) {
    const match = vertical.appointmentTypes.find((type) => type.id === appointmentType);
    if (match) return match.label;
  }
  return "Appointment";
}

export function getVerticalMetro(verticalId: VerticalId, metroSlug: string): VerticalMetro | undefined {
  return VERTICALS[verticalId].metros.find((metro) => metro.slug === metroSlug);
}

export function getVerticalOffice(verticalId: VerticalId, officeSlug: string): VerticalOffice | undefined {
  for (const metro of VERTICALS[verticalId].metros) {
    const match = metro.offices.find((officeItem) => officeItem.slug === officeSlug);
    if (match) return match;
  }
  return undefined;
}

export function getVerticalSeoPage(verticalId: VerticalId, slug: string): VerticalSeoPage | undefined {
  return VERTICALS[verticalId].seoPages.find((page) => page.slug === slug);
}

export function statementSuffixForVertical(verticalId: VerticalId): string {
  return VERTICALS[verticalId].statementSuffix;
}

export function stripeVerticalMetadata(verticalId: VerticalId) {
  return {
    site: "firstopenslot.com",
    brand: "First Open Slot",
    vertical: verticalId,
  } as const;
}
