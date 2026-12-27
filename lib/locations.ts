export type Faq = { question: string; answer: string };

export type Office = {
  slug: string;
  name: string;
  shortName: string;
  metroSlug: string;
  city: string;
  county: string;
  address: string;
  phone: string;
  hours: string;
  kind: "mega" | "standard" | "limited";
  statusNote?: string;
  waitLabel: string;
  summary: string;
  localAngle: string;
  backupNotes: string;
  tips: string[];
  faqs: Faq[];
  nearby: string[];
};

export type Metro = {
  slug: string;
  name: string;
  region: string;
  waitRange: string;
  waitNote: string;
  summary: string;
  localAngle: string;
  officeSlugs: string[];
  faqs: Faq[];
  nearbyMetros: string[];
};

export const WAIT_DISCLAIMER =
  "Wait ranges are typical estimates drawn from commonly reported Texas DPS appointment backlogs. They are not a live feed from DPS and they change as cancellations appear.";

const MEGA_HOURS =
  "Typically Monday–Thursday 7:30 a.m.–6:00 p.m. and Friday 7:30 a.m.–5:00 p.m. Confirm current hours on the official DPS office listing before you travel.";

const STANDARD_HOURS =
  "Typically Monday–Friday 8:00 a.m.–5:00 p.m., with Tuesday often open until 6:00 p.m. Confirm current hours on the official DPS office listing before you travel.";

export const offices: Office[] = [
  {
    slug: "dallas-south",
    name: "Dallas-South Mega Center",
    shortName: "Dallas South",
    metroSlug: "dallas",
    city: "Dallas",
    county: "Dallas",
    address: "39025 LBJ Service Road, Dallas, TX 75232",
    phone: "(214) 330-3958",
    hours: MEGA_HOURS,
    kind: "mega",
    statusNote:
      "If GPS struggles with the LBJ Service Road address, DPS has advised routing to 300 W Wheatland Rd and following the access road to the entrance.",
    waitLabel: "Often several weeks out for road tests and first-time licenses",
    summary:
      "Dallas-South is the high-volume Mega Center on the south side of Dallas. Road tests, teen permits, and first-time licenses all compete for the same appointment calendar, so openings disappear quickly when they post.",
    localAngle:
      "Southern Dallas, Duncanville, DeSoto, Lancaster, and Cedar Hill drivers often start here because it is the closest Mega Center. That convenience is also why the calendar stays tight. A cancellation at Dallas-South is usually claimed within minutes, which is why a text the moment a slot appears matters more than refreshing the scheduler once a day.",
    backupNotes:
      "Road-test appointments and first-time Texas licenses are the services customers most often tell us are backed up here. Out-of-state transfers also fill quickly when new residents arrive in waves at the start of a lease cycle.",
    tips: [
      "Bring the Impact Texas Teen Drivers or Impact Texas Drivers certificate if you are testing. DPS requires it to be dated within 90 days of the skills test.",
      "Have two proofs of Texas residency that match the name on your application.",
      "If you can travel, pair Dallas-South with Garland or Carrollton so a cancellation at any of the three can be locked in.",
    ],
    faqs: [
      {
        question: "How long is the wait for a road test at Dallas-South?",
        answer:
          "Customers commonly report waits of several weeks, and sometimes longer than a month, for a skills test at Dallas-South. Same-day and next-week openings do appear when someone cancels. Those are the slots we watch for and text you about.",
      },
      {
        question: "Is Dallas-South appointment only?",
        answer:
          "Yes. Texas DPS driver license services, including drive tests, are by appointment. Walking in without one is not a reliable way to be served.",
      },
    ],
    nearby: ["garland-mega-center", "carrollton-mega-center", "plano", "dallas"],
  },
  {
    slug: "garland-mega-center",
    name: "North Garland Mega Center",
    shortName: "Garland Mega Center",
    metroSlug: "dallas",
    city: "Garland",
    county: "Dallas",
    address: "5250 N. President George Bush Hwy, Garland, TX 75040",
    phone: "(214) 861-3700",
    hours: MEGA_HOURS,
    kind: "mega",
    waitLabel: "High demand from northeast Dallas and Collin County",
    summary:
      "The North Garland Mega Center serves a wide stretch of northeast Dallas County. It is one of the offices families check first for teen road tests, which keeps the skills-test calendar crowded.",
    localAngle:
      "Garland, Rowlett, Sachse, and east Richardson drivers treat this Mega Center as the default. Because it draws from both Dallas and the southern edge of Collin County, a preferred date window here should usually include at least one backup office such as Carrollton or Plano.",
    backupNotes:
      "Teen road tests and first-time licenses are the appointments that stay furthest out. Parents often need a date before a school break, which makes a narrow window harder to fill without watching cancellations.",
    tips: [
      "Teens testing at Garland still need the ITTD certificate, a permitted driver, and a vehicle that passes the DPS inspection.",
      "Tuesday evenings are popular. If your schedule allows a weekday morning, say so on the intake form.",
      "List Garland with Carrollton if you live near the President George Bush Turnpike.",
    ],
    faqs: [
      {
        question: "Can First Open Slot book a Garland road test in my teen’s name?",
        answer:
          "Yes. The appointment is booked in the applicant’s name on the official DPS scheduler. We text the parent or the teen, depending on who submitted the request, and we only lock the slot after you relay the DPS one-time verification code.",
      },
      {
        question: "What should I bring to the Garland Mega Center?",
        answer:
          "Bring identity, lawful presence, residency, and Social Security documentation for a first license, plus the learner license, ITD or ITTD certificate, insurance, and a registered vehicle with two plates for a road test. Confirm the current DPS checklist before the appointment.",
      },
    ],
    nearby: ["carrollton-mega-center", "plano", "dallas-south", "dallas"],
  },
  {
    slug: "carrollton-mega-center",
    name: "Carrollton Mega Center",
    shortName: "Carrollton Mega Center",
    metroSlug: "dallas",
    city: "Carrollton",
    county: "Denton",
    address: "4600 State Highway 121, Carrollton, TX 75010",
    phone: "(972) 394-4530",
    hours: MEGA_HOURS,
    kind: "mega",
    waitLabel: "Busy corridor office for Dallas, Plano, and Denton County",
    summary:
      "Carrollton sits on SH 121 and pulls appointment demand from north Dallas, Carrollton, Lewisville, and west Plano. It is a Mega Center, so drive tests and license services share one busy building.",
    localAngle:
      "People who work along the Dallas North Tollway often prefer Carrollton because the Friday close is earlier than a weekday evening but the weekday hours start at 7:30 a.m. Morning cancellations here are worth watching if you can leave work on short notice.",
    backupNotes:
      "Out-of-state transfers and first-time adult licenses show up constantly at Carrollton because of corporate relocations into north Dallas. Road tests remain the hardest slot to catch inside two weeks.",
    tips: [
      "New residents transferring a license should bring the out-of-state license, Texas residency proofs, and vehicle registration and insurance for vehicles they own.",
      "Adults 18–24 applying for a first Texas license generally need the six-hour adult driver education certificate unless they are surrendering a valid out-of-state license.",
      "Add Plano or Garland as a second office if Carrollton is your first choice but not your only option.",
    ],
    faqs: [
      {
        question: "Is Carrollton a good backup for Plano?",
        answer:
          "Yes. Carrollton is a Mega Center a short drive from Plano, and its calendar sometimes releases openings when Plano’s smaller office does not. We can watch both if you list them.",
      },
      {
        question: "Do you hold Carrollton appointments in a queue?",
        answer:
          "No. We do not hoard slots. We monitor availability and book only after you ask us to lock a specific opening and you relay the DPS verification code.",
      },
    ],
    nearby: ["plano", "garland-mega-center", "dallas-south", "dallas"],
  },
  {
    slug: "plano",
    name: "Plano Driver License Office",
    shortName: "Plano",
    metroSlug: "dallas",
    city: "Plano",
    county: "Collin",
    address: "825 Ohio Drive, Plano, TX 75093",
    phone: "(972) 867-4221",
    hours: STANDARD_HOURS,
    kind: "standard",
    waitLabel: "Smaller Collin County office; calendars fill fast",
    summary:
      "Plano’s driver license office is a standard DPS location, not a Mega Center. Fewer daily appointments means a cancellation is valuable and a full calendar can stay full for weeks.",
    localAngle:
      "West Plano and nearby Collin County neighborhoods prefer this office because it is close to home and school. The tradeoff is capacity. If your date window is tight, pairing Plano with Carrollton Mega Center gives the search a second calendar without leaving the north Dallas suburbs.",
    backupNotes:
      "Teen permits, road tests, and license renewals that cannot be done online all land on the same limited schedule. First-time appointments are the ones that slip furthest out.",
    tips: [
      "Confirm the Ohio Drive address and hours before you go. Standard offices keep different hours from Mega Centers.",
      "If you need a road test, ask whether your documents and vehicle are ready before we lock a short-notice slot. A missed inspection wastes the appointment.",
      "McKinney is another Collin County option if you can drive east.",
    ],
    faqs: [
      {
        question: "Why is Plano harder to book than a Mega Center?",
        answer:
          "A standard office simply posts fewer appointments. Demand from Plano, Frisco-adjacent neighborhoods, and west Collin County concentrates on those fewer slots.",
      },
      {
        question: "Can I request Plano and Carrollton together?",
        answer:
          "Yes. You can list up to three preferred offices. We watch each calendar you choose and text you when one of them has an opening inside your date window.",
      },
    ],
    nearby: ["carrollton-mega-center", "mckinney-office", "garland-mega-center", "dallas"],
  },
  {
    slug: "houston-north",
    name: "Houston North Mega Center",
    shortName: "Houston North",
    metroSlug: "houston",
    city: "Houston",
    county: "Harris",
    address: "8418 Veterans Memorial Drive, Houston, TX 77088",
    phone: "(281) 449-2685",
    hours: MEGA_HOURS,
    kind: "mega",
    waitLabel: "North Houston Mega Center with long road-test queues",
    summary:
      "Houston North Mega Center on Veterans Memorial Drive is a primary appointment hub for north Harris County. It is a different office from the Gessner Mega Center on the southwest side.",
    localAngle:
      "Drivers in Greenspoint, Spring Branch north, Aldine, and the Veterans Memorial corridor often search “Houston North” and “Gessner” as if they were one office. They are not. Listing both, plus Spring if you live farther north, is the practical way to catch a cancellation without crossing the entire metro for every maybe.",
    backupNotes:
      "Road tests and first-time licenses are the services that stay booked out. CDL skills exams are scheduled separately and are outside this concierge.",
    tips: [
      "Use the Veterans Memorial Drive address, not a Gessner search result, when this is the office you chose.",
      "Bring residency documents that show a Texas address. Hotel receipts are not a substitute for the proofs DPS lists.",
      "Morning slots are easier for many north Houston commuters to accept on short notice. Tell us if that is true for you.",
    ],
    faqs: [
      {
        question: "Is Houston North the same as Houston Gessner?",
        answer:
          "No. Houston North Mega Center is at 8418 Veterans Memorial Drive. Houston Gessner Mega Center is at 12220 South Gessner Road. We treat them as separate offices.",
      },
      {
        question: "How soon can a Houston North road test open up?",
        answer:
          "The posted calendar is often weeks out. Cancellations can appear with a few days’ notice. We text you when one matches the offices and dates you chose.",
      },
    ],
    nearby: ["houston-gessner", "spring-mega-center", "houston-dacoma", "houston"],
  },
  {
    slug: "houston-gessner",
    name: "Houston Gessner Mega Center",
    shortName: "Houston Gessner",
    metroSlug: "houston",
    city: "Houston",
    county: "Harris",
    address: "12220 South Gessner Road, Houston, TX 77071",
    phone: "(713) 219-4100",
    hours: MEGA_HOURS,
    kind: "mega",
    waitLabel: "Southwest Houston Mega Center; skills tests stay scarce",
    summary:
      "Gessner is the southwest Houston Mega Center. It handles a large share of Harris County road tests and first-time licenses, and the appointment board reflects that volume.",
    localAngle:
      "Alief, Sharpstown, Westwood, and southwest Houston families often cannot wait out a two-month road-test delay. Gessner cancellations are the realistic path to a sooner date, especially if Rosenberg or Dacoma is also acceptable.",
    backupNotes:
      "Skills tests are the tightest inventory. Out-of-state transfers rise whenever a new apartment cycle starts inside the Beltway.",
    tips: [
      "The road-test vehicle needs current registration, two plates, working doors, and proof of liability insurance that does not exclude the driver.",
      "Arrive with the learner license. If it was lost, DPS requires an approved identity document.",
      "List Rosenberg if a Fort Bend office is an acceptable drive.",
    ],
    faqs: [
      {
        question: "What documents does a Gessner road test require?",
        answer:
          "Typically the Texas learner license, the paid test receipt if you already paid, an ITD or ITTD certificate dated within 90 days, driver-education proof if you are under 25, insurance, and a qualifying vehicle. Confirm the official DPS road-test page before the appointment.",
      },
      {
        question: "Will you text me if a Gessner slot opens after hours?",
        answer:
          "Yes. Monitoring is built around SMS. When a matching opening appears, we text you. You reply with the DPS one-time code so we can lock it in your name.",
      },
    ],
    nearby: ["houston-dacoma", "rosenberg", "houston-north", "houston"],
  },
  {
    slug: "houston-dacoma",
    name: "Houston Dacoma Driver License Office",
    shortName: "Houston Dacoma",
    metroSlug: "houston",
    city: "Houston",
    county: "Harris",
    address: "4545 Dacoma, Houston, TX 77092",
    phone: "(713) 683-0541",
    hours: STANDARD_HOURS,
    kind: "standard",
    waitLabel: "Central northwest Houston office with limited daily slots",
    summary:
      "Dacoma is a standard Houston driver license office near the Northwest Freeway. It is useful when Gessner or Houston North is booked out, but it does not have Mega Center capacity.",
    localAngle:
      "Oak Forest, Garden Oaks, and near-northwest Houston customers like Dacoma because it avoids a cross-town drive. The calendar is smaller, so a preferred office list that includes only Dacoma will usually wait longer than a list that also includes a Mega Center.",
    backupNotes:
      "First-time licenses and transfers are common here. Road-test availability depends on the office’s testing schedule, which is narrower than at Gessner or Spring.",
    tips: [
      "Check whether the service you need is offered at Dacoma on the day you hope to go. Not every standard office runs the same mix of skills tests every day.",
      "Keep Gessner or Houston North on the list if your date window is short.",
      "Tuesday hours often run later than other weekdays. Confirm before you plan around a late appointment.",
    ],
    faqs: [
      {
        question: "Should I request only Dacoma?",
        answer:
          "Only if you cannot travel. A single standard office gives us fewer cancellations to catch. Adding one Mega Center usually shortens the search.",
      },
      {
        question: "Is Dacoma appointment only?",
        answer:
          "Yes. Texas DPS requires an appointment for driver license office services. We book that appointment in your name after you relay the verification code.",
      },
    ],
    nearby: ["houston-gessner", "houston-north", "spring-mega-center", "houston"],
  },
  {
    slug: "rosenberg",
    name: "Rosenberg Mega Center",
    shortName: "Rosenberg",
    metroSlug: "houston",
    city: "Rosenberg",
    county: "Fort Bend",
    address: "27750 Southwest Freeway, Rosenberg, TX 77471",
    phone: "(281) 517-1630",
    hours: MEGA_HOURS,
    kind: "mega",
    waitLabel: "Fort Bend Mega Center; often a relief valve for southwest Houston",
    summary:
      "Rosenberg Mega Center serves Fort Bend County from the Southwest Freeway. Houston customers who can drive west sometimes find a workable date here when inside-the-Loop offices are full.",
    localAngle:
      "Sugar Land, Richmond, Rosenberg, and southwest Houston drivers use this Mega Center for road tests and new-resident transfers. It is far enough from central Houston that some people skip it, which is exactly why it belongs on a three-office list.",
    backupNotes:
      "Road tests and out-of-state transfers are the appointments that bunch up. A flexible driver who can reach Rosenberg on a weekday morning has more chances than someone limited to one Houston office.",
    tips: [
      "Plan the drive on the Southwest Freeway with extra time. A short-notice slot is only useful if you can arrive on time.",
      "New Fort Bend residents should bring Texas residency proofs dated recently enough to satisfy DPS.",
      "Pair Rosenberg with Gessner if either side of the county line works.",
    ],
    faqs: [
      {
        question: "Is Rosenberg worth adding if I live in Houston?",
        answer:
          "If the drive is acceptable, yes. Mega Center cancellations in Fort Bend can appear when Houston offices show nothing inside your window.",
      },
      {
        question: "Do you charge extra for a Rosenberg appointment?",
        answer:
          "No. The concierge fee is a flat $39, and you pay only after the appointment is confirmed.",
      },
    ],
    nearby: ["houston-gessner", "houston-dacoma", "spring-mega-center", "houston"],
  },
  {
    slug: "spring-mega-center",
    name: "Spring Mega Center",
    shortName: "Spring Mega Center",
    metroSlug: "houston",
    city: "Spring",
    county: "Harris",
    address: "4740 Spring Cypress Rd, Ste 100, Spring, TX 77379",
    phone: "(281) 517-1620",
    hours: MEGA_HOURS,
    kind: "mega",
    waitLabel: "North Harris Mega Center; teen road tests book out",
    summary:
      "Spring Mega Center covers the Spring Cypress corridor and a large share of north Harris County. Teen driving tests and first licenses are steady demand.",
    localAngle:
      "Spring, Klein, Tomball-adjacent neighborhoods, and The Woodlands commuters often prefer this office over a drive to Gessner. School calendars create bursts of road-test demand before summer and before winter break.",
    backupNotes:
      "Skills tests for teens are the slowest inventory. Parents who can accept a weekday morning, not only a Saturday-style hope, have a better chance when a cancellation posts. DPS offices are generally closed on weekends, so weekday flexibility matters.",
    tips: [
      "Have the ITTD certificate printed or saved before we text you about a slot. The certificate must be current.",
      "A parent or guardian signature is part of a minor’s application. Do not leave that for the morning of the test.",
      "Houston North is the closest alternate Mega Center for many Spring customers.",
    ],
    faqs: [
      {
        question: "Can you watch Spring for a teen road test?",
        answer:
          "Yes. Choose Road Test or Teen Permit, list Spring and any backup offices, and tell us the date window. We text when a matching opening appears.",
      },
      {
        question: "Are weekend DPS appointments available in Spring?",
        answer:
          "Texas DPS driver license offices generally operate on weekdays. Plan around weekday hours and confirm the current schedule on the official listing.",
      },
    ],
    nearby: ["houston-north", "houston-dacoma", "houston-gessner", "houston"],
  },
  {
    slug: "austin-north-lamar",
    name: "Austin North Lamar Driver License Office",
    shortName: "Austin North Lamar",
    metroSlug: "austin",
    city: "Austin",
    county: "Travis",
    address: "6121 North Lamar Boulevard, Austin, TX 78752",
    phone: "(512) 424-2076",
    hours: STANDARD_HOURS,
    kind: "standard",
    waitLabel: "Central Austin office; first-time licenses stay backed up",
    summary:
      "North Lamar is a standard Austin driver license office. It is convenient for central and north-central Austin, and that convenience keeps the appointment list short.",
    localAngle:
      "Students, new graduates, and people who just moved inside Austin often try North Lamar first. Because it is not a Mega Center, a two-office search that also includes Pflugerville is usually more realistic than waiting on North Lamar alone.",
    backupNotes:
      "First-time Texas licenses and out-of-state transfers are the services that stack up. Road tests depend on the office’s testing capacity and often push people toward Pflugerville.",
    tips: [
      "Use the REAL ID document check on the DPS site before the appointment so a missing residency proof does not send you home.",
      "If you need a skills test, confirm North Lamar can schedule that service for your date.",
      "South Austin and Pflugerville are the usual backups inside the metro.",
    ],
    faqs: [
      {
        question: "Is North Lamar a Mega Center?",
        answer:
          "No. It is a standard driver license office at 6121 North Lamar Boulevard. Pflugerville is the Austin-area Mega Center.",
      },
      {
        question: "Can a new Austin resident book a transfer here?",
        answer:
          "Yes, if the office has an appointment for that service. New residents surrendering an out-of-state license should also be ready with Texas vehicle registration and insurance for vehicles they own.",
      },
    ],
    nearby: ["pflugerville-mega-center", "south-austin", "round-rock", "austin"],
  },
  {
    slug: "pflugerville-mega-center",
    name: "Pflugerville Mega Center",
    shortName: "Pflugerville Mega Center",
    metroSlug: "austin",
    city: "Pflugerville",
    county: "Travis",
    address: "216 East Wells Branch Parkway, Pflugerville, TX 78660",
    phone: "(512) 486-2800",
    hours: MEGA_HOURS,
    kind: "mega",
    waitLabel: "Austin-area Mega Center; road tests often weeks out",
    summary:
      "Pflugerville is the Mega Center for the Austin area. Round Rock, north Austin, and Pflugerville customers rely on it when smaller Travis County offices have no near-term skills tests.",
    localAngle:
      "The Wells Branch Parkway location is the practical Mega Center for anyone north of the river who needs a road test. Demand from Austin, Pflugerville, Hutto, and Round Rock lands on the same calendar, so a single preferred date rarely survives.",
    backupNotes:
      "Teen road tests and first-time licenses are the longest waits. Cancellations do appear, often with short notice, which is why SMS beats checking the scheduler at lunch.",
    tips: [
      "Round Rock does not have its own DPS driver license office in the listings we use. Pflugerville is the nearby Mega Center.",
      "Bring the ITD or ITTD certificate and a vehicle that will pass inspection.",
      "If you live south, South Austin may be a better second office than a cross-metro trip, but Pflugerville is still the capacity office.",
    ],
    faqs: [
      {
        question: "How far out are Pflugerville road tests?",
        answer:
          "Typical reported waits run several weeks and can stretch past a month. We watch for cancellations inside the date window you give us and text you when one matches.",
      },
      {
        question: "Can Round Rock customers use Pflugerville?",
        answer:
          "Yes. Round Rock drivers commonly book Pflugerville because it is the nearby Mega Center. You can preselect it from the Round Rock page.",
      },
    ],
    nearby: ["austin-north-lamar", "south-austin", "round-rock", "austin"],
  },
  {
    slug: "south-austin",
    name: "Austin South Driver License Office",
    shortName: "South Austin",
    metroSlug: "austin",
    city: "Austin",
    county: "Travis",
    address: "6425 South Interstate 35, Austin, TX 78744",
    phone: "(512) 444-5241",
    hours: STANDARD_HOURS,
    kind: "standard",
    waitLabel: "South Austin office; limited slots compared with Pflugerville",
    summary:
      "Austin South on South I-35 serves south Austin and nearby Travis County neighborhoods. It is a standard office, so appointment supply is thinner than at the Pflugerville Mega Center.",
    localAngle:
      "Customers in 78744, 78745, and 78748 often want to stay south of the river. That is reasonable for a license issuance appointment. For a road test with a deadline, adding Pflugerville gives the search a larger calendar.",
    backupNotes:
      "First-time licenses and transfers are steady. Skills-test dates, when offered, are claimed quickly by south Austin families.",
    tips: [
      "Confirm the suite and entrance on South I-35 before a short-notice trip.",
      "Bring two residency documents. A single piece of mail is often not enough.",
      "List Pflugerville if you can drive north for a sooner road test.",
    ],
    faqs: [
      {
        question: "Should south Austin customers only request this office?",
        answer:
          "You can, if travel is the constraint. If the goal is a sooner date, add Pflugerville or North Lamar so we have more than one calendar to watch.",
      },
      {
        question: "What is the concierge fee?",
        answer:
          "The fee is $39, charged only after your appointment is confirmed. There is no fee to submit a request.",
      },
    ],
    nearby: ["austin-north-lamar", "pflugerville-mega-center", "austin"],
  },
  {
    slug: "leon-valley",
    name: "Leon Valley Mega Center",
    shortName: "Leon Valley",
    metroSlug: "san-antonio",
    city: "Leon Valley",
    county: "Bexar",
    address: "7410 Huebner Road, Leon Valley, TX 78240",
    phone: "(210) 531-1000",
    hours: MEGA_HOURS,
    kind: "mega",
    waitLabel: "San Antonio’s Mega Center; high road-test demand",
    summary:
      "Leon Valley Mega Center on Huebner Road is the San Antonio area Mega Center. It is the office people mean when they search for a San Antonio DPS Mega Center appointment.",
    localAngle:
      "Northwest San Antonio, Leon Valley, and Medical Center commuters use this Mega Center for road tests and new licenses. Because it is the region’s high-capacity office, the calendar absorbs demand from across Bexar County and stays tight.",
    backupNotes:
      "Road tests and first-time licenses are the appointments that slip furthest out. Smaller San Antonio offices can help with some license services, but skills-test capacity concentrates here.",
    tips: [
      "Search results sometimes say “San Antonio Mega Center.” The Huebner Road Mega Center is the Leon Valley location.",
      "Teens need the ITTD certificate dated within 90 days of the test.",
      "Have insurance and registration ready before you accept a short-notice road-test text.",
    ],
    faqs: [
      {
        question: "Is Leon Valley the San Antonio Mega Center?",
        answer:
          "Yes. The Leon Valley Mega Center at 7410 Huebner Road is the San Antonio metro Mega Center. Our San Antonio Mega Center page points to the same office.",
      },
      {
        question: "Do you book the appointment with DPS for me?",
        answer:
          "We book it in your name on the official scheduler after you relay the one-time verification code DPS sends. We do not create a second appointment system.",
      },
    ],
    nearby: ["san-antonio-mega-center", "san-antonio"],
  },
  {
    slug: "san-antonio-mega-center",
    name: "San Antonio Mega Center (Leon Valley)",
    shortName: "San Antonio Mega Center",
    metroSlug: "san-antonio",
    city: "Leon Valley",
    county: "Bexar",
    address: "7410 Huebner Road, Leon Valley, TX 78240",
    phone: "(210) 531-1000",
    hours: MEGA_HOURS,
    kind: "mega",
    waitLabel: "Same Huebner Road Mega Center; searchers use both names",
    summary:
      "People searching for a San Antonio Mega Center appointment are looking for the Leon Valley Mega Center at 7410 Huebner Road. This page uses that search name and the same office facts.",
    localAngle:
      "San Antonio customers type both “Leon Valley DPS” and “San Antonio Mega Center.” Either search should land on clear office details, a realistic wait range, and a booking form that already has this Mega Center selected.",
    backupNotes:
      "The backlog is the same calendar as Leon Valley: road tests, teen permits moving toward a skills test, and first-time licenses. Watching this one office is useful; adding a date window of at least two weeks is more useful.",
    tips: [
      "Put the Huebner Road address in your navigation app, not a generic “San Antonio DPS” search.",
      "If you can only do mornings, say so. A slot you cannot attend is worse than waiting for the next text.",
      "Read the Leon Valley office page for the same address, hours, and nearby links.",
    ],
    faqs: [
      {
        question: "Are San Antonio Mega Center and Leon Valley different buildings?",
        answer:
          "No. Both names refer to the Mega Center at 7410 Huebner Road in Leon Valley. We keep both pages so either search finds the office.",
      },
      {
        question: "Is this a government website?",
        answer:
          "No. First Open Slot is an independent concierge. Official appointments are scheduled through Texas DPS.",
      },
    ],
    nearby: ["leon-valley", "san-antonio"],
  },
  {
    slug: "fort-worth-mega-center",
    name: "Fort Worth Mega Center",
    shortName: "Fort Worth Mega Center",
    metroSlug: "fort-worth",
    city: "Fort Worth",
    county: "Tarrant",
    address: "8301 Brentwood Stair Road, Fort Worth, TX 76120",
    phone: "(817) 285-1900",
    hours: MEGA_HOURS,
    kind: "mega",
    waitLabel: "Tarrant County Mega Center; Hurst closures add demand",
    summary:
      "Fort Worth Mega Center on Brentwood Stair Road is the high-capacity office for Tarrant County. It also absorbs customers when a nearby office is closed for repairs.",
    localAngle:
      "East Fort Worth, Arlington, and mid-cities drivers often end up here because it is the Mega Center. When Hurst is closed, DPS has directed scheduled Hurst customers to this office, which adds pressure to an already busy calendar.",
    backupNotes:
      "Road tests and first-time licenses are the long waits. Arlington customers without a local DPS driver license office commonly request this Mega Center.",
    tips: [
      "If your confirmation says Fort Worth Mega Center, go to Brentwood Stair Road even if you originally booked Hurst.",
      "Pair this office with a realistic date window. A single preferred Friday is rarely enough.",
      "Grand Prairie is another Tarrant-adjacent option if the drive works.",
    ],
    faqs: [
      {
        question: "Why are Hurst appointments showing up at Fort Worth Mega Center?",
        answer:
          "DPS has listed the Hurst office as temporarily closed for repairs and said scheduled appointments would be recognized at Fort Worth Mega Center. Confirm your own appointment location before you travel.",
      },
      {
        question: "Can Arlington residents request this office?",
        answer:
          "Yes. Arlington does not have a DPS driver license office in the listings we use, so Fort Worth Mega Center is a common choice.",
      },
    ],
    nearby: ["hurst", "arlington", "fort-worth"],
  },
  {
    slug: "hurst",
    name: "Hurst Driver License Office",
    shortName: "Hurst",
    metroSlug: "fort-worth",
    city: "Hurst",
    county: "Tarrant",
    address: "624 Northeast Loop 820, Hurst, TX 76053",
    phone: "(817) 299-1426",
    hours:
      "Hours are not currently listed while the office is marked temporarily closed. Confirm status on the official DPS office listing before you travel.",
    kind: "limited",
    statusNote:
      "DPS has listed Hurst as temporarily closed pending office repairs and said scheduled appointments will be recognized at Fort Worth Mega Center, 8301 Brentwood Stair Road, Fort Worth. Confirm before travelling.",
    waitLabel: "Office listed as temporarily closed; use Fort Worth Mega Center",
    summary:
      "Hurst is a mid-cities driver license office at Northeast Loop 820. It is currently listed as temporarily closed, with appointments recognized at Fort Worth Mega Center.",
    localAngle:
      "Hurst, North Richland Hills, and Bedford customers used this office because it sits on Loop 820. While it is closed, the useful plan is to watch Fort Worth Mega Center and keep Hurst on your list only if DPS reopens it inside your date window.",
    backupNotes:
      "The backlog that used to sit at Hurst now lands on Fort Worth Mega Center. Road tests are the appointments most affected.",
    tips: [
      "Do not drive to Loop 820 for a Hurst appointment unless DPS has confirmed the office is open and your confirmation names Hurst.",
      "Select Fort Worth Mega Center on the intake form if you need a date while Hurst is closed.",
      "Check the official DPS listing the day before any appointment.",
    ],
    faqs: [
      {
        question: "Is the Hurst DPS office open?",
        answer:
          "A current public office listing marks Hurst as temporarily closed pending repairs and points scheduled appointments to Fort Worth Mega Center. Status can change, so confirm with DPS before you travel.",
      },
      {
        question: "Can you still take a Hurst request?",
        answer:
          "Yes. Tell us Hurst is preferred, and also select Fort Worth Mega Center so we can watch the office that is actually scheduling appointments.",
      },
    ],
    nearby: ["fort-worth-mega-center", "arlington", "fort-worth"],
  },
  {
    slug: "mckinney-office",
    name: "McKinney Driver License Office",
    shortName: "McKinney",
    metroSlug: "mckinney",
    city: "McKinney",
    county: "Collin",
    address: "400 Power House St, McKinney, TX 75071",
    phone: "(214) 733-5350",
    hours: STANDARD_HOURS,
    kind: "standard",
    waitLabel: "Collin County office; growth keeps first-time licenses backed up",
    summary:
      "McKinney’s driver license office on Power House Street serves a fast-growing part of Collin County. It is a standard office, so the number of daily appointments is limited.",
    localAngle:
      "New households in McKinney, Melissa, and nearby Collin County often need a first Texas license or an out-of-state transfer. Local teens need road tests before they can drive to school and work. Both groups hit the same small calendar.",
    backupNotes:
      "First-time licenses and transfers are the steady backlog. If McKinney has nothing inside your window, Plano and Carrollton are the usual next offices to add.",
    tips: [
      "Bring residency proofs that show the new Collin County address.",
      "Tuesday is often the later weekday. Confirm hours before you request a late slot.",
      "Add Carrollton Mega Center if a sooner road test matters more than staying in McKinney.",
    ],
    faqs: [
      {
        question: "Is McKinney a Mega Center?",
        answer:
          "No. McKinney is a standard driver license office. Carrollton is the nearer Mega Center for many Collin County customers.",
      },
      {
        question: "Can you watch McKinney and Plano together?",
        answer:
          "Yes. List both offices, plus Carrollton if you want a third. We text you when any selected office has a matching opening.",
      },
    ],
    nearby: ["plano", "carrollton-mega-center", "dallas"],
  },
];

export const metros: Metro[] = [
  {
    slug: "dallas",
    name: "Dallas",
    region: "Dallas–Fort Worth",
    waitRange: "About 4–10 weeks",
    waitNote:
      "Typical estimated range for a first-available road test or first-time license at busy Dallas offices. Cancellations can be much sooner.",
    summary:
      "Dallas DPS appointments stack up at Dallas-South, Garland, Carrollton, and Plano. Road tests and first-time licenses are the services that most often sit weeks out.",
    localAngle:
      "Dallas County and the inner Collin County suburbs share a handful of high-demand offices. A search limited to one Mega Center can stall. A request that names two or three acceptable offices, plus a date window, gives cancellation watching something real to match.",
    officeSlugs: ["dallas-south", "garland-mega-center", "carrollton-mega-center", "plano"],
    faqs: [
      {
        question: "Which Dallas offices should I list?",
        answer:
          "Start with the office you can actually reach, then add one Mega Center. Dallas-South, Garland, and Carrollton are the high-capacity choices. Plano is the closer standard office for west Collin County.",
      },
      {
        question: "How does the Dallas concierge work?",
        answer:
          "You pick offices and dates. We watch for cancellations and text you. You reply with the DPS one-time code. We lock the appointment in your name. You pay $39 only after it is confirmed.",
      },
    ],
    nearbyMetros: ["fort-worth", "mckinney", "arlington"],
  },
  {
    slug: "houston",
    name: "Houston",
    region: "Gulf Coast",
    waitRange: "About 5–12 weeks",
    waitNote:
      "Typical estimated range at busy Houston-area offices for road tests and first-time licenses. Not a live DPS feed.",
    summary:
      "Houston appointment demand spreads across Houston North, Gessner, Dacoma, Spring, and Rosenberg. The two Mega Centers people mix up, Houston North and Gessner, are separate offices.",
    localAngle:
      "Harris County is large enough that the “nearest” office and the “soonest” office are often different. A useful Houston request names the side of town you can drive and at least one Mega Center on that side.",
    officeSlugs: [
      "houston-north",
      "houston-gessner",
      "houston-dacoma",
      "rosenberg",
      "spring-mega-center",
    ],
    faqs: [
      {
        question: "What is the difference between Houston North and Gessner?",
        answer:
          "Houston North Mega Center is at 8418 Veterans Memorial Drive. Houston Gessner Mega Center is at 12220 South Gessner Road. Choose the one you can reach, or list both.",
      },
      {
        question: "Can Rosenberg help if Houston offices are full?",
        answer:
          "Often yes, if the Fort Bend drive is acceptable. Rosenberg is a Mega Center and belongs on many southwest Houston shortlists.",
      },
    ],
    nearbyMetros: ["austin", "san-antonio"],
  },
  {
    slug: "austin",
    name: "Austin",
    region: "Central Texas",
    waitRange: "About 6–12 weeks",
    waitNote:
      "Typical estimated range for Austin-area road tests and first-time licenses. Cancellations can beat that range.",
    summary:
      "Austin customers usually compare North Lamar, South Austin, and the Pflugerville Mega Center. Pflugerville is the capacity office for skills tests.",
    localAngle:
      "Austin’s standard offices are convenient and small. The Mega Center in Pflugerville absorbs road-test demand from Austin and Round Rock. If your deadline is a school or job start date, include Pflugerville even if you live in the city.",
    officeSlugs: ["austin-north-lamar", "pflugerville-mega-center", "south-austin"],
    faqs: [
      {
        question: "Where is the Austin Mega Center?",
        answer:
          "The Austin-area Mega Center is in Pflugerville at 216 East Wells Branch Parkway. North Lamar and South Austin are standard offices.",
      },
      {
        question: "Do Round Rock residents use Austin offices?",
        answer:
          "Yes. Round Rock does not have a DPS driver license office in the listings we use, so Pflugerville is the usual Mega Center.",
      },
    ],
    nearbyMetros: ["round-rock", "san-antonio"],
  },
  {
    slug: "san-antonio",
    name: "San Antonio",
    region: "South Texas",
    waitRange: "About 4–9 weeks",
    waitNote:
      "Typical estimated range for San Antonio road tests and first-time licenses. Not a live availability feed.",
    summary:
      "San Antonio’s Mega Center is the Leon Valley office on Huebner Road. Road tests and first-time licenses are the appointments that stay furthest out.",
    localAngle:
      "Bexar County demand concentrates on Leon Valley because it is the Mega Center. Smaller offices can handle some license services, but a skills test with a deadline usually means watching this Mega Center and keeping your phone nearby for the text.",
    officeSlugs: ["leon-valley", "san-antonio-mega-center"],
    faqs: [
      {
        question: "Where is the San Antonio Mega Center?",
        answer:
          "It is the Leon Valley Mega Center at 7410 Huebner Road, Leon Valley, TX 78240.",
      },
      {
        question: "How do I get a sooner San Antonio road test?",
        answer:
          "Keep your documents ready, allow a date window rather than one day, and reply quickly when a cancellation text arrives. We watch the calendar and text you; you relay the DPS code so we can lock the slot.",
      },
    ],
    nearbyMetros: ["austin", "houston"],
  },
  {
    slug: "fort-worth",
    name: "Fort Worth",
    region: "Dallas–Fort Worth",
    waitRange: "About 4–10 weeks",
    waitNote:
      "Typical estimated range for Fort Worth and mid-cities road tests. Hurst’s temporary closure can push demand onto the Mega Center.",
    summary:
      "Fort Worth Mega Center is the Tarrant County capacity office. Hurst is listed as temporarily closed, with appointments recognized at the Mega Center.",
    localAngle:
      "Fort Worth, the mid-cities, and Arlington all lean on the Brentwood Stair Road Mega Center. A request should name that office unless DPS has reopened Hurst and you have confirmed it.",
    officeSlugs: ["fort-worth-mega-center", "hurst"],
    faqs: [
      {
        question: "Should I still request Hurst?",
        answer:
          "You can list it, but also list Fort Worth Mega Center while Hurst is marked closed. We watch the offices you select.",
      },
      {
        question: "Is Fort Worth separate from Dallas for booking?",
        answer:
          "Yes. Choose the Fort Worth metro if those offices are the ones you can reach. You may still add a Dallas office only if you would actually attend there.",
      },
    ],
    nearbyMetros: ["dallas", "arlington"],
  },
  {
    slug: "el-paso",
    name: "El Paso",
    region: "West Texas",
    waitRange: "About 2–6 weeks",
    waitNote:
      "Typical estimated range for El Paso driver license appointments. Local waits are often shorter than in Houston or Austin, and they still move.",
    summary:
      "El Paso has several DPS driver license offices, including Hondo Pass, Gateway, Northwest, and Scott Simpson. This concierge watches for openings that match the date window you choose.",
    localAngle:
      "El Paso waits are often less severe than the big central Texas metros, but a specific office and a specific week can still be unavailable. Tell us which El Paso offices you can reach and whether a road test or a first license is the goal.",
    officeSlugs: [],
    faqs: [
      {
        question: "Which El Paso offices can I request?",
        answer:
          "Name the El Paso office you prefer in the notes, or choose El Paso as the metro and list “any El Paso office” in your date request. We confirm the office with you by text before anything is booked.",
      },
      {
        question: "Do El Paso road tests need an ITTD certificate?",
        answer:
          "Yes. Teens need the Impact Texas Teen Drivers certificate, and adults taking a skills test need the applicable Impact Texas Drivers certificate, dated within 90 days.",
      },
    ],
    nearbyMetros: [],
  },
  {
    slug: "arlington",
    name: "Arlington",
    region: "Dallas–Fort Worth",
    waitRange: "About 4–10 weeks",
    waitNote:
      "Typical estimated range, based on the Fort Worth and Dallas offices Arlington drivers actually use. Arlington has no DPS driver license office in the listings we use.",
    summary:
      "Arlington does not have a DPS driver license office in the public listings we use. Customers usually book Fort Worth Mega Center, and sometimes a Dallas office if that drive is easier.",
    localAngle:
      "Living in Arlington does not create a local appointment calendar. The practical search is Fort Worth Mega Center first, with Hurst only if DPS shows it open again. Dallas-South is an option for east Arlington drivers who already travel toward Dallas.",
    officeSlugs: ["fort-worth-mega-center", "hurst", "dallas-south"],
    faqs: [
      {
        question: "Is there a DPS office in Arlington?",
        answer:
          "Not in the driver license office listings we use. Plan on Fort Worth Mega Center or another nearby office, and confirm the address on your DPS confirmation.",
      },
      {
        question: "Can you watch Fort Worth for an Arlington customer?",
        answer:
          "Yes. Choose Arlington as the metro and select Fort Worth Mega Center. We text you when a matching slot opens.",
      },
    ],
    nearbyMetros: ["fort-worth", "dallas"],
  },
  {
    slug: "mckinney",
    name: "McKinney",
    region: "Dallas–Fort Worth",
    waitRange: "About 4–9 weeks",
    waitNote:
      "Typical estimated range for McKinney and nearby Collin County appointments. Not a live DPS feed.",
    summary:
      "McKinney’s office on Power House Street is a standard Collin County location. First-time licenses and transfers stay busy as the city grows.",
    localAngle:
      "McKinney customers who need a date sooner than the local office shows should add Plano or Carrollton. The Mega Center has more daily capacity, and a cancellation there can beat a McKinney-only search.",
    officeSlugs: ["mckinney-office", "plano", "carrollton-mega-center"],
    faqs: [
      {
        question: "What is the McKinney DPS address?",
        answer:
          "400 Power House St, McKinney, TX 75071. Confirm hours before you go.",
      },
      {
        question: "Can a McKinney teen request a road test through First Open Slot?",
        answer:
          "Yes. Choose Road Test, list McKinney and any backup offices, and have the ITTD certificate and vehicle documents ready before a short-notice slot.",
      },
    ],
    nearbyMetros: ["dallas", "fort-worth"],
  },
  {
    slug: "round-rock",
    name: "Round Rock",
    region: "Central Texas",
    waitRange: "About 6–12 weeks",
    waitNote:
      "Typical estimated range, based on the Pflugerville Mega Center and Austin offices Round Rock drivers use. Round Rock has no DPS driver license office in the listings we use.",
    summary:
      "Round Rock does not have a DPS driver license office in the listings we use. The nearby Mega Center is Pflugerville, with Austin North Lamar as a second option for some customers.",
    localAngle:
      "Round Rock, Hutto, and north Williamson County drivers usually need Pflugerville for a road test. The wait feels local even though the building is in Travis County. Put Pflugerville on the request if a sooner skills test is the goal.",
    officeSlugs: ["pflugerville-mega-center", "austin-north-lamar"],
    faqs: [
      {
        question: "Where do Round Rock residents take a DPS road test?",
        answer:
          "Most use the Pflugerville Mega Center at 216 East Wells Branch Parkway, unless DPS schedules them at another office. Confirm the address on the appointment confirmation.",
      },
      {
        question: "Can I preselect Pflugerville from this page?",
        answer:
          "Yes. The booking link on this page opens the intake form with Round Rock and Pflugerville already selected.",
      },
    ],
    nearbyMetros: ["austin"],
  },
];

export function getOffice(slug: string): Office | undefined {
  return offices.find((office) => office.slug === slug);
}

export function getMetro(slug: string): Metro | undefined {
  return metros.find((metro) => metro.slug === slug);
}

export function getLocation(slug: string): { kind: "metro"; metro: Metro } | { kind: "office"; office: Office } | undefined {
  const metro = getMetro(slug);
  if (metro) return { kind: "metro", metro };
  const office = getOffice(slug);
  if (office) return { kind: "office", office };
  return undefined;
}

export function allLocationSlugs(): string[] {
  const slugs = [...metros.map((metro) => metro.slug), ...offices.map((office) => office.slug)];
  return [...new Set(slugs)];
}

export function officesForMetro(metroSlug: string): Office[] {
  const metro = getMetro(metroSlug);
  if (!metro) return [];
  return metro.officeSlugs
    .map((slug) => getOffice(slug))
    .filter((office): office is Office => Boolean(office));
}

export const EL_PASO_OFFICES = [
  {
    name: "El Paso Hondo Pass",
    address: "4505 Hondo Pass, El Paso, TX 79904",
    phone: "(915) 751-6455",
  },
  {
    name: "El Paso Gateway",
    address: "7300 Gateway East, El Paso, TX 79915",
    phone: "(915) 598-3487",
  },
  {
    name: "El Paso Northwest",
    address: "1854 Northwestern, El Paso, TX 79912",
    phone: "(915) 877-1647",
  },
  {
    name: "El Paso Scott Simpson",
    address: "11612 Scott Simpson Drive, El Paso, TX 79936",
    phone: "(915) 849-4100",
  },
] as const;
