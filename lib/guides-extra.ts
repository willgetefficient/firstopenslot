import type { GuidePage } from "@/lib/content";

export const extraGuides: GuidePage[] = [
  {
    slug: "texas-dps-same-day-cancellation-appointments",
    title: "What time does Texas DPS release same-day cancellation appointments?",
    metaTitle: "What Time Does Texas DPS Release Same-Day Cancellation Appointments?",
    metaDescription:
      "Texas DPS does not publish one statewide clock time for same-day or cancellation appointments. Additional slots are released throughout the day, fill quickly, and are scheduled online.",
    quickAnswer:
      "Texas DPS does not publish a single statewide time when same-day or cancellation appointments drop. DPS says most offices release a limited number of additional appointments throughout the day, and those openings fill quickly.",
    summary:
      "People search for a magic hour because near-term DPS dates are scarce. The official rule is narrower: services are by appointment, extra slots appear during the day, and a cancellation can show up whenever another customer gives a time back.",
    sections: [
      {
        heading: "What DPS actually says about same-day openings",
        body: [
          "The Texas DPS appointment page says all in-office driver license services are by scheduled appointment. It also says a limited number of additional appointments are available at most driver license offices daily, that those appointments are made available throughout the day, and that they can be scheduled online.",
          "DPS also says most offices have a limited number of same-day appointments and that those appointments fill up quickly. The public wait-time report notes that estimated next-available dates do not include earlier appointments that may appear because another customer canceled or rescheduled.",
        ],
      },
      {
        heading: "Why there is no reliable 7 a.m. or midnight drop",
        body: [
          "Cancellations are created by other customers, not by a published statewide release clock. A slot can appear in the morning, at lunch, or later in the afternoon. Checking once in the evening misses openings that were claimed during the workday.",
          "The official scheduler is https://www.txdpsscheduler.com. If your local office is missing from the list, DPS says that usually means no appointments are currently open there. The next closest office may still have dates.",
        ],
      },
      {
        heading: "Carrollton is the same-day exception",
        body: [
          "DPS office listings say all driver license offices have a limited number of same-day appointments on a first-come, first-served basis, except the Carrollton Mega Center. Carrollton moved to appointment-only service and does not offer those same-day slots.",
          "If Carrollton is your preferred office, plan around a booked appointment or a cancellation on the regular calendar. Do not drive there expecting a same-day walk-up slot.",
        ],
      },
      {
        heading: "How to use a short-notice opening",
        body: [
          "A same-day or next-day slot only helps if you can leave work, bring the documents DPS requires, and arrive no earlier than 30 minutes before the appointment. DPS cancels appointments after 30 minutes late.",
          "First Open Slot watches the offices and dates you choose and texts you when a matching cancellation appears. We book the appointment in your name after you relay the DPS one-time verification code. We are not Texas DPS, and we do not hold slots to resell.",
        ],
      },
    ],
    faqs: [
      {
        question: "What time does Texas DPS release same-day cancellation appointments?",
        answer:
          "DPS does not publish one statewide release time. Additional appointments at most offices are made available throughout the day, and cancellations appear when other customers give slots back. Those openings fill quickly.",
      },
      {
        question: "Can I get a same-day appointment at the Carrollton Mega Center?",
        answer:
          "No. DPS says Carrollton is appointment-only and does not offer the limited same-day appointments available at other offices.",
      },
      {
        question: "Do I have to go to the office to catch a same-day slot?",
        answer:
          "DPS says additional appointments can be scheduled online. If you arrive without an appointment, a self-service kiosk can book a same-day slot only if one is still available.",
      },
    ],
    related: [
      { href: "/texas-dps/guides/texas-dps-mega-center-walk-in", label: "Can you walk into a Mega Center?" },
      { href: "/texas-dps/guides/how-to-get-a-faster-texas-dps-appointment", label: "Faster appointment guide" },
      { href: "/texas-dps/locations", label: "Metro and office pages" },
      { href: "/texas-dps/book", label: "Ask us to watch cancellations" },
    ],
  },
  {
    slug: "texas-dps-mega-center-walk-in",
    title: "Can you walk into a Texas DPS Mega Center without an appointment?",
    metaTitle: "Can You Walk Into a Texas DPS Mega Center Without an Appointment?",
    metaDescription:
      "Texas DPS Mega Centers are appointment-only. You cannot reliably walk in and be served. Most offices offer limited same-day appointments; Carrollton does not.",
    quickAnswer:
      "No. Texas DPS driver license services, including Mega Centers, are by appointment. Walking in without a booked slot is not a reliable way to be served, even though most offices offer a limited number of same-day appointments that fill quickly.",
    summary:
      "Mega Centers exist to add capacity in large metros. They are still appointment offices. A walk-in hope is how people lose a morning in a parking lot.",
    sections: [
      {
        heading: "Appointment-only is the rule",
        body: [
          "DPS says all in-office driver license and ID card services are by scheduled appointment. That includes drive tests. The official scheduler is the place to book, change, or confirm a time.",
          "If you arrive without an appointment, DPS says you can use a self-service kiosk in the office to schedule a slot if one is available that day, or to book another day or location. That is not the same as walking up and being served.",
        ],
      },
      {
        heading: "Same-day appointments are limited, not a walk-in line",
        body: [
          "DPS office listings say all driver license offices have a limited number of same-day appointments on a first-come, first-served basis, and that those appointments fill quickly. Customers who book those appointments at the office can leave and return at the designated time.",
          "The Carrollton Mega Center is the stated exception. DPS moved Carrollton to appointment-only service and stopped offering same-day appointments there.",
        ],
        bullets: [
          "Dallas-South, Garland, Houston North, Houston Gessner, Spring, Rosenberg, Pflugerville, Leon Valley, and Fort Worth Mega Centers still follow the appointment rule.",
          "A kiosk booking is still an appointment. If the same-day pool is gone, the kiosk cannot create a new examiner.",
          "Arrive no earlier than 30 minutes before a booked time. DPS cancels appointments after 30 minutes late.",
        ],
      },
      {
        heading: "What to do instead of walking in",
        body: [
          "Book the soonest official appointment you can actually attend, then watch for a cancellation at that office or a nearby Mega Center. Widen the office list before you widen the hope of a walk-in.",
          "First Open Slot can watch those calendars and text you when a matching opening appears. We book in your name after you relay the DPS verification code. We do not operate a second line at the Mega Center door.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can you walk into a Texas DPS Mega Center without an appointment?",
        answer:
          "No. DPS driver license services are by appointment. Without a booked slot, a kiosk can only schedule an appointment if one is still available. You should not expect to walk in and be served.",
      },
      {
        question: "Do Mega Centers offer same-day appointments?",
        answer:
          "Most Texas DPS offices offer a limited number of same-day appointments that fill quickly. DPS says the Carrollton Mega Center does not offer those same-day appointments.",
      },
      {
        question: "Is First Open Slot a way to skip the appointment rule?",
        answer:
          "No. We book an official DPS appointment in your name. We are an independent concierge, not a Texas DPS office, and we do not hoard or resell slots.",
      },
    ],
    related: [
      { href: "/texas-dps/guides/texas-dps-same-day-cancellation-appointments", label: "Same-day cancellation times" },
      { href: "/texas-dps/locations/dallas-south", label: "Dallas-South Mega Center" },
      { href: "/texas-dps/locations/pflugerville-mega-center", label: "Pflugerville Mega Center" },
      { href: "/texas-dps/book", label: "Book a watched appointment" },
    ],
  },
  {
    slug: "texas-dps-road-test-documents-vehicle-requirements",
    title: "Texas DPS road test checklist: exact documents and vehicle requirements",
    metaTitle: "Texas DPS Road Test Documents and Vehicle Requirements",
    metaDescription:
      "Exact Texas DPS road test documents and vehicle requirements: learner license, ITD certificate within 90 days, driver education if under 25, insurance, registration, and two plates.",
    quickAnswer:
      "For a Texas DPS road test, bring your learner license, the driving-test fee or 90-day payment receipt, an Impact Texas certificate dated within 90 days, driver-education proof if you are under 25, liability insurance, and a vehicle with current registration and two plates. The vehicle must also pass the DPS safety inspection before the drive starts.",
    summary:
      "This is the document-and-vehicle list DPS publishes for a skills test. Use it before you accept a short-notice appointment. Confirm the current DPS road-test page the day before you go.",
    sections: [
      {
        heading: "Documents DPS lists for the driving test",
        body: [
          "DPS says to bring the items below to a drive-test appointment. A missing certificate or an expired payment can end the visit before the examiner starts the car.",
        ],
        bullets: [
          "Texas learner license, or a Texas driver license with a B restriction. If it was lost, DPS requires one approved identity document.",
          "The driving test fee, or the payment receipt if you already paid. DPS says that payment is good for only 90 days.",
          "Certificate of completion for the Impact Texas Drivers requirement. The certificate must be dated within 90 days of the skills test.",
          "If you are younger than 25, proof of driver education: DE-964/DEE-964 from a certified school, DE-964E from a public high school, parent-taught DE-964/DEE-964, or the adult ADE-1317/ADEE-1317 certificate.",
          "Proof of current liability insurance for the vehicle. The applicant cannot be listed as an excluded driver.",
        ],
      },
      {
        heading: "Vehicle requirements",
        body: [
          "DPS inspects the vehicle before the drive. Unusual mechanical issues, including doors that do not open from inside or outside, fail the inspection.",
        ],
        bullets: [
          "Current registration sticker.",
          "Two license plates, one on the front bumper and one on the rear bumper.",
          "Working lights, horn, mirrors, seat belts, brake lights, and the other safety items on the DPS drive-test preparation list.",
          "No additional passengers in the vehicle during the driving test.",
        ],
      },
      {
        heading: "Rental vehicles",
        body: [
          "A rental can be used only if the person testing is an authorized driver on the rental agreement, the company allows driving tests, and liability insurance covers the vehicle. Confirm all three before you accept a short-notice test around a rental.",
        ],
      },
      {
        heading: "Which Impact Texas course applies",
        body: [
          "DPS says Impact Texas Teen Drivers is the 2-hour video for drivers aged 15-17 in an approved parent-taught or minor driver education course. Impact Texas Adult Drivers is the 1-hour video for drivers aged 18-24 who must complete adult driver education, and for drivers 25 or older.",
          "The ITD course must be completed after behind-the-wheel driver education requirements and before the skills test. It does not replace the distracted-driving module inside driver education.",
        ],
      },
    ],
    faqs: [
      {
        question: "What documents do I need for a Texas DPS road test?",
        answer:
          "Typically a Texas learner license, the test fee or 90-day receipt, an Impact Texas certificate dated within 90 days, driver-education proof if you are under 25, liability insurance, and a qualifying vehicle. Confirm the current DPS list before the appointment.",
      },
      {
        question: "What vehicle requirements does Texas DPS check before a road test?",
        answer:
          "DPS looks for current registration, two license plates, doors that open from inside and outside, and the safety items on its drive-test preparation list. A failed inspection ends the appointment.",
      },
      {
        question: "How long is a Texas driving-test payment valid?",
        answer:
          "DPS says a driving-test payment is good for only 90 days. The expiration date is listed on the payment receipt.",
      },
    ],
    related: [
      { href: "/texas-dps/guides/texas-dps-road-test-checklist", label: "Parent and teen checklist" },
      { href: "/texas-dps/guides/texas-teen-road-test-appointment-sooner", label: "Teen road test sooner" },
      { href: "/texas-dps/road-test", label: "Road test concierge" },
      { href: "/texas-dps/book", label: "Watch for a road test" },
    ],
  },
  {
    slug: "texas-teen-road-test-appointment-sooner",
    title: "How to get a Texas teen driver road test appointment sooner (ITTD + DE-964 guide)",
    metaTitle: "How to Get a Texas Teen Road Test Appointment Sooner | ITTD and DE-964",
    metaDescription:
      "Get a Texas teen road test sooner by finishing ITTD and DE-964 first, listing more than one office, and watching cancellations. DPS does not sell earlier teen slots.",
    quickAnswer:
      "A Texas teen can get a road test sooner only if a real DPS cancellation opens and the teen is already test-ready with a learner license, DE-964, and an ITTD certificate dated within 90 days. Finish those certificates first, list more than one office, and watch the calendar during the day.",
    summary:
      "Teen skills tests are the appointment families feel most. The path to a sooner date is readiness plus cancellation watching, not a walk-in at a Mega Center.",
    sections: [
      {
        heading: "Finish ITTD and DE-964 before you hunt dates",
        body: [
          "DPS requires the Impact Texas Teen Drivers certificate before a teen skills test, and the certificate must be dated within 90 days of the test. Drivers younger than 25 also need driver-education proof, commonly the DE-964 or DEE-964 from a certified school or approved parent-taught program.",
          "If those certificates are unfinished, a cancellation this week is not usable. Complete the classroom or parent-taught requirements, the learner-license holding rules that apply to your teen, and ITTD before you ask anyone to watch for a short-notice test.",
        ],
      },
      {
        heading: "Widen the office list around school calendars",
        body: [
          "Teen demand spikes before summer and before school breaks. A single neighborhood office can sit weeks out. Pair that office with the nearest Mega Center: Garland or Carrollton for north Dallas, Houston Gessner or Spring for Harris County, Pflugerville for Austin, Leon Valley for San Antonio, and Fort Worth Mega Center for Tarrant County.",
          "Carrollton does not offer same-day appointments. Use it for a booked or cancellation slot on the regular calendar, not as a morning walk-up plan.",
        ],
      },
      {
        heading: "Have the vehicle ready for a text on short notice",
        body: [
          "The examiner will inspect registration, two plates, doors, lights, and insurance. The teen cannot be an excluded driver. No parent rides along during the test.",
          "A parent can submit a First Open Slot request and receive the texts. The appointment is booked in the teen’s name after the DPS one-time verification code is relayed. The $39 fee is charged only after that appointment is confirmed.",
        ],
      },
    ],
    faqs: [
      {
        question: "How can I get a Texas teen road test appointment sooner?",
        answer:
          "Finish DE-964 and ITTD first, list more than one office, and watch for cancellations during the day. DPS does not create extra teen inventory on request. A concierge can watch the offices you choose and text you when a match appears.",
      },
      {
        question: "Does a teen need both ITTD and DE-964 for the road test?",
        answer:
          "Yes, if the driver is in the teen path. DPS requires the ITTD certificate dated within 90 days of the skills test, and drivers younger than 25 need driver-education proof such as DE-964.",
      },
      {
        question: "Who gets the text when a teen slot opens?",
        answer:
          "The mobile number on the request. A parent can receive the texts. The appointment itself is booked in the teen’s name.",
      },
    ],
    related: [
      { href: "/texas-dps/guides/texas-dps-road-test-checklist", label: "Parent and teen checklist" },
      { href: "/texas-dps/guides/texas-dps-road-test-documents-vehicle-requirements", label: "Documents and vehicle rules" },
      { href: "/texas-dps/road-test", label: "Road test concierge" },
      { href: "/texas-dps/locations/garland-mega-center", label: "Garland Mega Center" },
      { href: "/texas-dps/book", label: "Watch for a teen road test" },
    ],
  },
  {
    slug: "first-time-adult-texas-driver-license-appointment",
    title: "First-time adult Texas driver license appointment guide (18–24 vs 25+)",
    metaTitle: "First-Time Adult Texas Driver License Appointment | Ages 18-24 vs 25+",
    metaDescription:
      "First-time adult Texas driver license rules: ages 18-24 generally need a six-hour adult driver education course; ages 25+ do not. Both still need a DPS appointment and identity documents.",
    quickAnswer:
      "Adults 18 through 24 applying for a first Texas driver license generally must complete a six-hour adult driver education course before testing. Adults 25 and older do not have that driver-education requirement, but they still need a DPS appointment plus identity, residency, lawful-presence, and Social Security documentation.",
    summary:
      "A first adult license is an office appointment, and it may also require a knowledge test and a road test. The age split at 25 changes the education rule, not the appointment rule.",
    sections: [
      {
        heading: "Ages 18 through 24",
        body: [
          "DPS says a six-hour adult driver education course is required for a first Texas driver license if you are 18 through 24. That requirement is waived for new residents 18 or older who are surrendering a valid, unexpired out-of-state license.",
          "If a skills test is required, DPS also requires the Impact Texas certificate dated within 90 days. Ages 18-24 who must take adult driver education use the adult ITD course, not the teen ITTD video.",
        ],
      },
      {
        heading: "Ages 25 and older",
        body: [
          "DPS says there is no driver-education requirement for ages 25 and older. First-time applicants in that group still schedule an office appointment, pass the vision exam, and complete any required knowledge and skills tests.",
          "If a driving test is required, the Impact Texas Adult Drivers certificate still applies and must be dated within 90 days of the skills test.",
        ],
      },
      {
        heading: "Documents for the office visit",
        body: [
          "DPS lists proof of U.S. citizenship or lawful presence, Texas residency, identity, and a Social Security number. The public First Open Slot form does not ask for SSN digits. We request booking details securely only when we are ready to lock a slot.",
        ],
        bullets: [
          "Schedule the appointment on the official DPS scheduler or ask a concierge to watch for a cancellation.",
          "A license appointment and a road-test appointment are not always the same slot.",
          "DPS application fees are paid to DPS. The First Open Slot fee is a separate $39, due only after the appointment is confirmed.",
        ],
      },
    ],
    faqs: [
      {
        question: "Do adults 18-24 need driver education for a first Texas license?",
        answer:
          "Generally yes. DPS requires a six-hour adult driver education course for ages 18 through 24 applying for a first Texas driver license, unless they are new residents surrendering a valid, unexpired out-of-state license.",
      },
      {
        question: "Do adults 25 and older need driver education for a first Texas license?",
        answer:
          "No. DPS says there is no driver-education requirement for ages 25 and older. They still need an appointment and the identity, residency, and lawful-presence documents DPS lists.",
      },
      {
        question: "Can First Open Slot book a first-time adult license appointment?",
        answer:
          "Yes. Choose First-Time License, pick offices and dates, and we watch for an opening. We book in your name after you relay the DPS verification code. $39 is charged only after confirmation.",
      },
    ],
    related: [
      { href: "/texas-dps/first-time-license", label: "First-time license concierge" },
      { href: "/texas-dps/guides/moving-to-texas-out-of-state-license-transfer", label: "Out-of-state transfer guide" },
      { href: "/texas-dps/guides/texas-dps-road-test-documents-vehicle-requirements", label: "Road test documents" },
      { href: "/texas-dps/book", label: "Start a first-license request" },
    ],
  },
  {
    slug: "moving-to-texas-out-of-state-license-transfer",
    title: "Moving to Texas: how to transfer an out-of-state driver license faster",
    metaTitle: "Moving to Texas: Transfer an Out-of-State Driver License Faster",
    metaDescription:
      "New Texas residents can drive on a valid out-of-state license for up to 90 days. Transfer faster by registering vehicles, gathering residency proofs, and watching more than one DPS office.",
    quickAnswer:
      "New Texas residents may drive on a valid, unexpired out-of-state license for up to 90 days after moving, then must transfer to a Texas license. You can get that appointment faster by registering any vehicles you own, gathering residency documents first, and watching more than one DPS office for a cancellation.",
    summary:
      "The 90-day clock starts when you become a Texas resident. The delay is usually the appointment, not the knowledge test, because DPS waives knowledge and skills exams for many valid out-of-state licenses.",
    sections: [
      {
        heading: "The 90-day rule and the exam waiver",
        body: [
          "DPS says new residents can legally drive with a valid, unexpired license from another U.S. state, U.S. territory, Canadian province, or qualifying country for up to 90 days after moving to Texas.",
          "If you surrender a valid license from another U.S. state, U.S. territory, or Canada, DPS says you are not required to take the knowledge or skills exams. An out-of-state non-commercial license can be transferred if it is valid and not expired over two years. If it expired two or more years ago, Texas knowledge and driving tests are required.",
        ],
      },
      {
        heading: "Register vehicles before the license appointment",
        body: [
          "DPS says that before applying for a Texas driver license, new residents surrendering an out-of-state license must show that each vehicle they own is registered in Texas, or state that they do not own a vehicle. Proof of insurance, or a statement that you do not own a vehicle, is also part of the application list.",
          "A missing county registration receipt is a common reason a sooner appointment still fails. Handle TxDMV registration before you accept a short-notice DPS slot.",
        ],
      },
      {
        heading: "How to get the transfer appointment faster",
        body: [
          "Transfer demand jumps when leases turn over in Houston, Dallas, Austin, and San Antonio. List the offices you can reach in the first two weeks, including a Mega Center, rather than only the closest pin on the map.",
          "The six-hour adult driver education requirement is waived for new residents 18 or older who surrender a valid, unexpired out-of-state license. You still need identity, Texas residency, lawful presence, and Social Security documentation at the office.",
          "First Open Slot watches the offices you choose and texts you when a transfer appointment opens. We book it in your name after you relay the DPS verification code. $0 is charged today. The $39 fee is due only after the appointment is confirmed.",
        ],
      },
    ],
    faqs: [
      {
        question: "How long can I drive in Texas with an out-of-state license?",
        answer:
          "DPS says new residents may drive with a valid, unexpired out-of-state license for up to 90 days after moving to Texas. After that, you need a Texas license.",
      },
      {
        question: "Do I have to take the Texas driving test to transfer my out-of-state license?",
        answer:
          "Usually no, if you are 18 or older and surrender a valid out-of-state license that is not expired over two years. DPS says those applicants are exempt from the knowledge and skills exams. Confirm your own eligibility on the DPS site.",
      },
      {
        question: "How can I get a Texas license transfer appointment faster?",
        answer:
          "Register any vehicles you own, gather residency documents, and watch more than one DPS office for a cancellation. First Open Slot can monitor those offices and text you when a matching appointment opens.",
      },
    ],
    related: [
      { href: "/texas-dps/first-time-license", label: "First licenses and transfers" },
      { href: "/texas-dps/guides/first-time-adult-texas-driver-license-appointment", label: "First-time adult license guide" },
      { href: "/texas-dps/locations/houston", label: "Houston offices" },
      { href: "/texas-dps/locations/dallas", label: "Dallas offices" },
      { href: "/texas-dps/book", label: "Watch for a transfer appointment" },
    ],
  },
];
