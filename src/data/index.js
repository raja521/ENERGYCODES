/* ==========================================================================
   Mock data — Energy Code Data Intake & Reporting Tool (frontend demo)
   Nothing here is live and no API is called. Values are representative
   samples used to demonstrate screen behavior. Records the user enters are
   kept in the browser only — see src/lib/permitStore.js.
   ========================================================================== */

export const PROJECT_TYPES = [
  'Commercial – New Construction',
  'Commercial – Alteration',
  'Residential – New Construction',
  'Residential – Addition / Alteration'
];

export const CODE_CYCLES = ['2015 IECC', '2018 IECC', '2021 IECC', '2024 IECC (proposed)'];

export const COMPLIANCE_PATHS = ['Performance', 'Prescriptive'];

export const STATUS_META = {
  compliant: { label: 'Compliant',   icon: 'check-circle', cls: 'compliant' },
  review:    { label: 'Needs review', icon: 'alert',        cls: 'review' },
  rejected:  { label: 'Rejected',     icon: 'x-circle',     cls: 'rejected' }
};

/* Code sections referenced across the demo (IECC numbering). */
export const CODE_SECTIONS = {
  'C405.2.1':   'Interior lighting controls — occupancy / vacancy sensors',
  'R402.4.1.2': 'Building thermal envelope air leakage testing',
  'C403.1.1':   'Mechanical system sizing and load calculations',
  'R403.3.5':   'Duct leakage testing (post-construction)',
  'C402.5.1':   'Continuous air barrier — documentation and detailing',
  'R404.1':     'High-efficacy lighting in dwelling units',
  'C405.3':     'Exterior lighting power allowance',
  'R403.5.3':   'Service water heating — pipe insulation'
};

/* --------------------------------------------------------------- permits -- */
/* 18 sample records, spread across the last 11 months. */
export const SAMPLE_PERMITS = [
  {
    id: 'BP-2026-04188', address: '8720 Georgia Ave, Silver Spring',
    projectType: 'Commercial – New Construction', codeCycle: '2021 IECC',
    path: 'Performance', submitted: '2026-07-21', reviewer: 'A. Whitfield',
    status: 'review', area: 84500, reviewDays: 5.5, sections: ['C403.1.1'],
    metrics: { energyCostSavings: 6.5, envelopeUA: 0.052, hvacEff: 'VRF, 12.4 IEER', lpd: 0.61, blowerDoor: null, ductLeak: null },
    note: 'Load calculations submitted without outdoor design conditions; comment issued.'
  },
  {
    id: 'BP-2026-04102', address: '212 Ritchie Pkwy, Rockville',
    projectType: 'Residential – New Construction', codeCycle: '2021 IECC',
    path: 'Prescriptive', submitted: '2026-07-09', reviewer: 'M. Okafor',
    status: 'compliant', area: 3480, reviewDays: 2.5, sections: [],
    metrics: { energyCostSavings: null, envelopeUA: 0.045, hvacEff: '96 AFUE / 16 SEER2', lpd: null, blowerDoor: 2.6, ductLeak: 3.1 },
    note: 'Blower door and duct leakage reports attached at intake.'
  },
  {
    id: 'BP-2026-03974', address: '4550 Montgomery Ave, Bethesda',
    projectType: 'Commercial – Alteration', codeCycle: '2021 IECC',
    path: 'Prescriptive', submitted: '2026-06-30', reviewer: 'D. Fenwick',
    status: 'rejected', area: 12200, reviewDays: 9.0, sections: ['C405.2.1', 'C402.5.1'],
    metrics: { energyCostSavings: null, envelopeUA: 0.068, hvacEff: 'RTU, 11.2 IEER', lpd: 0.88, blowerDoor: null, ductLeak: null },
    note: 'Lighting control narrative missing for open office; air barrier detail not shown at roof/wall joint.'
  },
  {
    id: 'BP-2026-03901', address: '19100 Wisteria Dr, Germantown',
    projectType: 'Residential – Addition / Alteration', codeCycle: '2021 IECC',
    path: 'Prescriptive', submitted: '2026-06-22', reviewer: 'S. Delgado',
    status: 'compliant', area: 940, reviewDays: 2.0, sections: [],
    metrics: { energyCostSavings: null, envelopeUA: 0.048, hvacEff: 'Existing system reused', lpd: null, blowerDoor: 3.4, ductLeak: 3.8 },
    note: 'Addition under 1,000 sq ft; envelope-only review.'
  },
  {
    id: 'BP-2026-03855', address: '11301 Georgia Ave, Wheaton',
    projectType: 'Commercial – New Construction', codeCycle: '2021 IECC',
    path: 'Performance', submitted: '2026-06-11', reviewer: 'A. Whitfield',
    status: 'compliant', area: 156000, reviewDays: 4.0, sections: [],
    metrics: { energyCostSavings: 11.2, envelopeUA: 0.041, hvacEff: 'Chilled water, 0.55 kW/ton', lpd: 0.54, blowerDoor: null, ductLeak: null },
    note: 'Whole-building energy model exceeds baseline by 11.2%.'
  },
  {
    id: 'BP-2026-03720', address: '7500 Maple Ave, Takoma Park',
    projectType: 'Residential – Addition / Alteration', codeCycle: '2018 IECC',
    path: 'Prescriptive', submitted: '2026-05-28', reviewer: 'M. Okafor',
    status: 'review', area: 620, reviewDays: 6.0, sections: ['R402.4.1.2'],
    metrics: { energyCostSavings: null, envelopeUA: 0.055, hvacEff: 'Ductless mini-split, 18 SEER2', lpd: null, blowerDoor: null, ductLeak: null },
    note: 'Air leakage test result not provided; visual inspection option not documented.'
  },
  {
    id: 'BP-2026-03688', address: '1500 Research Blvd, Rockville',
    projectType: 'Commercial – Alteration', codeCycle: '2021 IECC',
    path: 'Prescriptive', submitted: '2026-05-19', reviewer: 'D. Fenwick',
    status: 'compliant', area: 8600, reviewDays: 3.0, sections: [],
    metrics: { energyCostSavings: null, envelopeUA: 0.060, hvacEff: 'VAV reheat, 12.0 IEER', lpd: 0.66, blowerDoor: null, ductLeak: null },
    note: 'Tenant fit-out; lighting power 22% below allowance.'
  },
  {
    id: 'BP-2026-03502', address: '2803 Olney Sandy Spring Rd, Olney',
    projectType: 'Residential – New Construction', codeCycle: '2021 IECC',
    path: 'Performance', submitted: '2026-05-06', reviewer: 'S. Delgado',
    status: 'rejected', area: 4120, reviewDays: 11.5, sections: ['R403.3.5', 'R402.4.1.2'],
    metrics: { energyCostSavings: 4.1, envelopeUA: 0.050, hvacEff: '95 AFUE / 15 SEER2', lpd: null, blowerDoor: 5.4, ductLeak: 6.2 },
    note: 'Duct leakage 6.2 CFM25/100 sq ft exceeds limit; blower door 5.4 ACH50 above the 3.0 threshold.'
  },
  {
    id: 'BP-2026-03410', address: '9200 Old Georgetown Rd, Bethesda',
    projectType: 'Commercial – New Construction', codeCycle: '2021 IECC',
    path: 'Performance', submitted: '2026-04-24', reviewer: 'A. Whitfield',
    status: 'compliant', area: 61000, reviewDays: 3.5, sections: [],
    metrics: { energyCostSavings: 8.7, envelopeUA: 0.044, hvacEff: 'Heat pump, 3.4 COP', lpd: 0.58, blowerDoor: null, ductLeak: null },
    note: 'Commissioning plan included with permit set.'
  },
  {
    id: 'BP-2026-03277', address: '640 Hungerford Dr, Rockville',
    projectType: 'Commercial – Alteration', codeCycle: '2018 IECC',
    path: 'Prescriptive', submitted: '2026-04-13', reviewer: 'D. Fenwick',
    status: 'review', area: 5400, reviewDays: 5.0, sections: ['C405.3'],
    metrics: { energyCostSavings: null, envelopeUA: 0.071, hvacEff: 'Existing RTU reused', lpd: 0.79, blowerDoor: null, ductLeak: null },
    note: 'Exterior lighting schedule missing wattage for canopy fixtures.'
  },
  {
    id: 'BP-2026-03104', address: '18330 Clarksburg Rd, Clarksburg',
    projectType: 'Residential – New Construction', codeCycle: '2021 IECC',
    path: 'Prescriptive', submitted: '2026-03-30', reviewer: 'M. Okafor',
    status: 'compliant', area: 3910, reviewDays: 2.5, sections: [],
    metrics: { energyCostSavings: null, envelopeUA: 0.046, hvacEff: 'Heat pump, 9.0 HSPF2', lpd: null, blowerDoor: 2.1, ductLeak: 2.4 },
    note: 'All ducts inside conditioned space.'
  },
  {
    id: 'BP-2026-02988', address: '3701 University Blvd, Kensington',
    projectType: 'Residential – Addition / Alteration', codeCycle: '2018 IECC',
    path: 'Prescriptive', submitted: '2026-03-17', reviewer: 'S. Delgado',
    status: 'rejected', area: 780, reviewDays: 8.5, sections: ['R404.1'],
    metrics: { energyCostSavings: null, envelopeUA: 0.058, hvacEff: 'Existing system reused', lpd: null, blowerDoor: 3.9, ductLeak: 4.4 },
    note: 'High-efficacy lighting fraction not documented; fixture schedule omitted.'
  },
  {
    id: 'BP-2026-02840', address: '12500 Middlebrook Rd, Germantown',
    projectType: 'Commercial – New Construction', codeCycle: '2018 IECC',
    path: 'Performance', submitted: '2026-02-26', reviewer: 'A. Whitfield',
    status: 'compliant', area: 42800, reviewDays: 4.5, sections: [],
    metrics: { energyCostSavings: 7.8, envelopeUA: 0.049, hvacEff: 'RTU, 13.1 IEER', lpd: 0.63, blowerDoor: null, ductLeak: null },
    note: 'Energy model reviewed and accepted on first submission.'
  },
  {
    id: 'BP-2026-02713', address: '10400 Connecticut Ave, Kensington',
    projectType: 'Commercial – Alteration', codeCycle: '2018 IECC',
    path: 'Prescriptive', submitted: '2026-02-10', reviewer: 'D. Fenwick',
    status: 'rejected', area: 3200, reviewDays: 10.0, sections: ['C405.2.1'],
    metrics: { energyCostSavings: null, envelopeUA: 0.065, hvacEff: 'Existing system reused', lpd: 0.94, blowerDoor: null, ductLeak: null },
    note: 'No occupancy sensors shown in conference and storage rooms.'
  },
  {
    id: 'BP-2026-02551', address: '9601 Falls Rd, Potomac',
    projectType: 'Residential – New Construction', codeCycle: '2018 IECC',
    path: 'Performance', submitted: '2026-01-27', reviewer: 'M. Okafor',
    status: 'compliant', area: 5240, reviewDays: 3.0, sections: [],
    metrics: { energyCostSavings: 9.4, envelopeUA: 0.043, hvacEff: 'Geothermal, 4.1 COP', lpd: null, blowerDoor: 1.8, ductLeak: 2.0 },
    note: 'HERS-rated design; rater report attached.'
  },
  {
    id: 'BP-2026-02390', address: '15825 Shady Grove Rd, Gaithersburg',
    projectType: 'Commercial – New Construction', codeCycle: '2018 IECC',
    path: 'Prescriptive', submitted: '2026-01-08', reviewer: 'A. Whitfield',
    status: 'review', area: 27400, reviewDays: 6.5, sections: ['C402.5.1'],
    metrics: { energyCostSavings: null, envelopeUA: 0.056, hvacEff: 'RTU, 12.6 IEER', lpd: 0.69, blowerDoor: null, ductLeak: null },
    note: 'Air barrier continuity at the foundation/wall interface needs a detail.'
  },
  {
    id: 'BP-2025-02201', address: '3820 International Dr, Silver Spring',
    projectType: 'Commercial – Alteration', codeCycle: '2018 IECC',
    path: 'Prescriptive', submitted: '2025-12-15', reviewer: 'D. Fenwick',
    status: 'compliant', area: 9100, reviewDays: 3.5, sections: [],
    metrics: { energyCostSavings: null, envelopeUA: 0.062, hvacEff: 'VAV, 11.8 IEER', lpd: 0.71, blowerDoor: null, ductLeak: null },
    note: 'Lighting controls narrative provided at intake.'
  },
  {
    id: 'BP-2025-02044', address: '26100 Ridge Rd, Damascus',
    projectType: 'Residential – New Construction', codeCycle: '2018 IECC',
    path: 'Prescriptive', submitted: '2025-11-20', reviewer: 'S. Delgado',
    status: 'review', area: 2960, reviewDays: 7.0, sections: ['R403.5.3'],
    metrics: { energyCostSavings: null, envelopeUA: 0.051, hvacEff: '95 AFUE / 15 SEER2', lpd: null, blowerDoor: 2.9, ductLeak: 3.5 },
    note: 'Hot water pipe insulation R-value not called out on plumbing riser.'
  }
];

/* ------------------------------------------------------ monthly aggregates -- */
/* Compliance rate at first review, by project category (percent). */
export const TREND_MONTHS = [
  '2025-08','2025-09','2025-10','2025-11','2025-12',
  '2026-01','2026-02','2026-03','2026-04','2026-05','2026-06','2026-07'
];

export const TREND_SERIES = [
  { key: 'cnc', name: 'Commercial – new construction', color: 'var(--series-1)', hex: '#2a78d6',
    values: [78, 80, 79, 82, 84, 83, 86, 85, 88, 89, 90, 91] },
  { key: 'calt', name: 'Commercial – alterations', color: 'var(--series-2)', hex: '#eb6834',
    values: [66, 68, 65, 70, 69, 72, 71, 74, 73, 76, 78, 79] },
  { key: 'res', name: 'Residential', color: 'var(--series-3)', hex: '#1baf7a',
    values: [84, 85, 83, 86, 88, 87, 89, 90, 89, 91, 92, 93] }
];

/* Permit volume by month and review outcome (whole department). */
export const VOLUME_BY_MONTH = [
  { month: '2025-08', compliant: 71, review: 22, rejected: 14 },
  { month: '2025-09', compliant: 78, review: 24, rejected: 15 },
  { month: '2025-10', compliant: 74, review: 26, rejected: 17 },
  { month: '2025-11', compliant: 66, review: 19, rejected: 11 },
  { month: '2025-12', compliant: 58, review: 16, rejected: 9 },
  { month: '2026-01', compliant: 81, review: 23, rejected: 13 },
  { month: '2026-02', compliant: 86, review: 21, rejected: 12 },
  { month: '2026-03', compliant: 94, review: 25, rejected: 14 },
  { month: '2026-04', compliant: 102, review: 24, rejected: 12 },
  { month: '2026-05', compliant: 109, review: 22, rejected: 11 },
  { month: '2026-06', compliant: 115, review: 20, rejected: 10 },
  { month: '2026-07', compliant: 97, review: 18, rejected: 8 }
];

/* Top rejected code sections — the bridge from reporting to policy. */
export const TOP_REJECTED = [
  {
    section: 'C405.2.1',
    title: CODE_SECTIONS['C405.2.1'],
    count: 42,
    scope: 'Commercial',
    trend: '+6 vs. prior quarter',
    reason: 'Submitted drawings show fixture layouts but no control narrative. Reviewers cannot tell whether occupancy or vacancy sensors are provided in enclosed spaces, so the section is cited by default.',
    rootCause: 'The code text lists control requirements by space type, but the County submission checklist does not ask for a control narrative as a named document.',
    amendment: 'Add to the County submission checklist and local amendment: “For all commercial permits, provide a lighting control narrative identifying, for each enclosed space type, the control type (occupancy, vacancy, time-switch, daylight-responsive), the controlled load, and the sheet where the device is shown. A control narrative is required regardless of compliance path.”',
    impact: [
      'Removes the most common single cause of first-review rejection',
      'Estimated 28–34 fewer rejection cycles per year',
      'No change to the technical requirement — a documentation clarification only'
    ]
  },
  {
    section: 'R402.4.1.2',
    title: CODE_SECTIONS['R402.4.1.2'],
    count: 35,
    scope: 'Residential',
    trend: '+2 vs. prior quarter',
    reason: 'Air leakage test reports arrive after the permit is issued, or list an ACH50 result without the tester’s certification number, so the field cannot be verified at review.',
    rootCause: 'Timing ambiguity: applicants read the testing requirement as a field-inspection item, while review staff expect a signed report or a written commitment at intake.',
    amendment: 'Adopt a clarification: “At permit application, the applicant shall submit either (a) a completed air leakage test report signed by a certified tester, including the tester’s certification number, or (b) a signed acknowledgement that testing will be completed and filed before the final inspection. Applications with neither shall be marked incomplete rather than rejected.”',
    impact: [
      'Converts a rejection into an intake completeness check',
      'Estimated 20+ fewer resubmittals per year',
      'Preserves the testing requirement in full'
    ]
  },
  {
    section: 'C403.1.1',
    title: CODE_SECTIONS['C403.1.1'],
    count: 28,
    scope: 'Commercial',
    trend: '−3 vs. prior quarter',
    reason: 'Load calculations are provided but omit the outdoor design conditions and ventilation assumptions used, so equipment sizing cannot be checked against the calculation.',
    rootCause: 'No standard cover sheet exists for load calculations; each design firm formats them differently.',
    amendment: 'Publish a one-page “Mechanical Load Calculation Summary” form (outdoor design conditions, indoor setpoints, ventilation rate, calculated heating/cooling load, selected equipment capacity, oversizing percentage) and require it as the cover sheet for the calculation package.',
    impact: [
      'Standardizes what reviewers see first',
      'Shortens mechanical review by an estimated 0.5 day per permit',
      'Reusable as a public-facing applicant tool'
    ]
  },
  {
    section: 'R403.3.5',
    title: CODE_SECTIONS['R403.3.5'],
    count: 24,
    scope: 'Residential',
    trend: '+1 vs. prior quarter',
    reason: 'Duct leakage results exceed the allowed rate, or the test is reported for the wrong stage (rough-in values submitted where post-construction values are required).',
    rootCause: 'Applicants are not consistently told which test stage the County accepts, and the exemption for ducts entirely inside conditioned space is not surfaced at intake.',
    amendment: 'Amend the checklist to require the test stage to be stated on the report, and add an intake question: “Are all ducts and air handlers located entirely within conditioned space?” An affirmative answer routes to the documented exemption instead of a test requirement.',
    impact: [
      'Eliminates rejections caused by the wrong test stage',
      'Surfaces an existing exemption applicants routinely miss',
      'Estimated 12–16 fewer rejection cycles per year'
    ]
  },
  {
    section: 'C402.5.1',
    title: CODE_SECTIONS['C402.5.1'],
    count: 19,
    scope: 'Commercial',
    trend: '−1 vs. prior quarter',
    reason: 'The air barrier is specified in the project manual but not drawn continuously; reviewers cannot trace it through the foundation, roof, and fenestration transitions.',
    rootCause: 'The requirement is performance-worded; there is no County expectation for where continuity must be shown graphically.',
    amendment: 'Add a clarification bulletin: “Provide at least three details showing air barrier continuity — foundation-to-wall, wall-to-roof, and wall-to-fenestration — with the air barrier highlighted in a single, legend-identified line weight or color across all details.”',
    impact: [
      'Gives reviewers and applicants the same explicit expectation',
      'Reduces back-and-forth correspondence on envelope review',
      'Aligns with practice already used by several peer jurisdictions'
    ]
  },
  {
    section: 'R404.1',
    title: CODE_SECTIONS['R404.1'],
    count: 12,
    scope: 'Residential',
    trend: '−4 vs. prior quarter',
    reason: 'Fixture schedules omit lamp type, so the high-efficacy fraction cannot be computed at review.',
    rootCause: 'Small residential alteration submissions frequently have no fixture schedule at all.',
    amendment: 'For residential alterations, accept a one-line statement on the plan — “100% of permanently installed fixtures are high-efficacy” — in place of a full fixture schedule, and add that line to the plan-note template published on the County website.',
    impact: [
      'Right-sizes documentation to project scale',
      'Estimated 8–10 fewer rejection cycles per year',
      'Lowest-effort change of the six'
    ]
  }
];

/* Compliance rate by project type, current quarter. */
export const RATE_BY_TYPE = [
  { name: 'Residential – new construction',      rate: 93 },
  { name: 'Commercial – new construction',       rate: 91 },
  { name: 'Residential – addition / alteration', rate: 88 },
  { name: 'Commercial – alteration',             rate: 79 }
];

/* Reviewers offered by the intake form's datalist. */
export const REVIEWERS = ['A. Whitfield', 'M. Okafor', 'D. Fenwick', 'S. Delgado'];

/* Upstream systems the production tool would read from. Shown as a header
   badge so the integration story is visible without being built. */
export const DATA_SOURCES = {
  label: 'Infor · ProjectDox',
  state: 'ok',
  systems: [
    { name: 'Infor', role: 'Permit master record', state: 'ok', detail: 'Read-only · last sync 4 min ago' },
    { name: 'ProjectDox / Avolve', role: 'Plan review & markups', state: 'ok', detail: 'Read-only · last sync 11 min ago' },
    { name: 'County GIS', role: 'Address & parcel validation', state: 'ok', detail: 'Read-only · last sync 2 min ago' },
    { name: 'Nightly reporting extract', role: 'Warehouse load', state: 'warn', detail: 'Queued — runs 02:00' }
  ],
  note: 'Connections are simulated for this demonstration. No credentials are stored and no request leaves this browser.'
};

/* System status widget (mock telemetry). */
export const SYSTEM_STATUS = {
  activeSessions: 18,
  licensedSessions: 30,
  avgResponseMs: 340,
  uptime: '99.94%',
  integrations: [
    { name: 'Infor (permit master record)', state: 'ok',   detail: 'Last sync 4 min ago' },
    { name: 'ProjectDox / Avolve (plan review)', state: 'ok', detail: 'Last sync 11 min ago' },
    { name: 'Nightly reporting extract', state: 'warn', detail: 'Queued — runs 02:00' }
  ]
};

export const DASHBOARD_STATS = {
  permitsProcessed: 1284,
  permitsDelta: '+142 vs. prior quarter',
  complianceRate: 87.4,
  complianceDelta: 3.1,
  avgReviewDays: 4.2,
  reviewDelta: -0.8,
  openItems: 46
};

/* ------------------------------------------------------- public guidance -- */
/* Sample one-pagers showing how a code topic would be explained to an
   applicant or homeowner. Written at roughly an 8th-grade reading level:
   short sentences, no undefined jargon, the requirement stated before the
   reasoning. Each is derived from one of the most-cited sections above. */
export const GUIDANCE_TOPICS = [
  {
    id: 'air-leakage',
    section: 'R402.4.1.2',
    title: 'Air leakage testing for new and remodeled homes',
    subtitle: 'What a blower door test is, and what you need to give us',
    audience: 'Homeowners, builders and remodelers',
    updated: 'July 2026',
    readingLevel: 'Grade 8',
    figure: 'blowerDoor',
    summary:
      'Your new home has to be tested to see how much outside air leaks in. A tester seals a fan into your front door and measures the leaks. You must send us the test result before your final inspection. If you do not, we cannot close out the permit.',
    sections: [
      {
        heading: 'What the rule says',
        paragraphs: [
          'Every new home — and most whole-house remodels — must pass an air leakage test. The measured leakage cannot be more than 3.0 air changes per hour at 50 pascals. That number is written as “3.0 ACH50”.',
          'A certified tester does the test. They fit a fan into an exterior doorway, run it, and record how hard the fan has to work to hold the house at a set pressure. A leaky house makes the fan work harder, which produces a higher number.'
        ]
      },
      {
        heading: 'Why the County asks for it',
        paragraphs: [
          'Air leaks are the single biggest cause of drafts, high heating bills and uneven room temperatures. Sealing them is cheaper during construction than after. The test confirms the sealing work was actually done, rather than only drawn on the plans.'
        ]
      },
      {
        heading: 'What you need to send us',
        list: [
          'A signed test report from a certified tester, showing the ACH50 result.',
          'The tester’s certification number, printed on the report.',
          'The address and permit number, so we can match the report to your file.'
        ]
      }
    ],
    steps: [
      { title: 'Book the tester early', body: 'Hire a certified tester once drywall is up and windows and doors are installed. Testers are often booked two to three weeks out.' },
      { title: 'Seal before you test', body: 'Close the gaps around windows, doors, pipes, wires and the attic hatch first. Most failed tests are caused by one or two large, easy-to-fix openings.' },
      { title: 'Run the test', body: 'The test takes about an hour. You will get a written report the same day or the next day.' },
      { title: 'Send us the report', body: 'Upload it with your permit file, or bring a copy to the final inspection. We cannot close the permit without it.' },
      { title: 'If you did not pass', body: 'Seal the leaks the tester found and test again. There is no penalty for a failed first test.' }
    ],
    faqs: [
      { q: 'How much does the test cost?', a: 'Usually $250 to $450 for a single-family home in this area. Some builders include it in their contract — ask before you hire your own tester.' },
      { q: 'Do I need this for a small addition?', a: 'Usually not. Additions under 1,000 square feet are normally reviewed on the envelope only. Ask your reviewer if you are unsure.' },
      { q: 'Who counts as a certified tester?', a: 'Anyone holding a current BPI, RESNET/HERS or equivalent certification. The certification number goes on the report.' },
      { q: 'Can I test before drywall?', a: 'You can test early to find problems, but the result we accept is the one measured on the finished house.' }
    ],
    contact: 'Residential Energy Code Review · 240-777-0311 · energycode@montgomerycountymd.gov'
  },
  {
    id: 'lighting-controls',
    section: 'C405.2.1',
    title: 'Lighting controls in commercial buildings',
    subtitle: 'Why we ask for a control narrative, and what belongs in it',
    audience: 'Architects, engineers and tenant contractors',
    updated: 'July 2026',
    readingLevel: 'Grade 9',
    figure: 'lighting',
    summary:
      'Enclosed rooms in commercial buildings need automatic lighting controls, such as occupancy sensors. Your drawings must say which control goes in which room. A short written “control narrative” is the fastest way to show us. Without it, this section is the most common reason a permit is sent back.',
    sections: [
      {
        heading: 'What the rule says',
        paragraphs: [
          'Lights in enclosed spaces must switch off automatically when the space is empty. Depending on the room, that means an occupancy sensor, a vacancy sensor, a time switch, or a daylight-responsive control.',
          'The requirement depends on what the room is used for. An open office, a private office, a conference room and a storage closet each have different rules.'
        ]
      },
      {
        heading: 'Why plans get sent back',
        paragraphs: [
          'Most submitted drawings show where the light fixtures go, but not how they are controlled. A reviewer looking at a fixture layout cannot tell whether a sensor is provided, so the section gets cited and the permit comes back to you.'
        ]
      },
      {
        heading: 'What a control narrative includes',
        list: [
          'Each enclosed space type in the project — for example: private office, conference room, corridor, storage.',
          'The control provided for that space — occupancy, vacancy, time switch, or daylight-responsive.',
          'What the control switches off — all lighting, or a named portion of it.',
          'The drawing sheet where the device is shown.'
        ]
      }
    ],
    steps: [
      { title: 'List your space types', body: 'Work from the room schedule. Group rooms that share the same control approach.' },
      { title: 'Name the control for each', body: 'One line per space type is enough. A table is ideal.' },
      { title: 'Point to the sheet', body: 'Give the sheet number where the device appears, so the reviewer does not have to search.' },
      { title: 'Submit it with the drawings', body: 'Put the narrative on the electrical cover sheet, or attach it as a separate PDF named “Lighting Control Narrative”.' }
    ],
    faqs: [
      { q: 'Is a narrative required on the prescriptive path too?', a: 'Yes. It is required regardless of which compliance path you choose.' },
      { q: 'Our project is a small tenant fit-out. Still required?', a: 'Yes, for the spaces inside your scope of work. It can be a few lines.' },
      { q: 'Can I just note “per code” on the drawings?', a: 'No. That does not tell the reviewer which control is in which room, so the section will still be cited.' }
    ],
    contact: 'Commercial Energy Code Review · 240-777-0311 · energycode@montgomerycountymd.gov'
  },
  {
    id: 'duct-leakage',
    section: 'R403.3.5',
    title: 'Duct leakage testing',
    subtitle: 'Which test we accept, and when you may be exempt',
    audience: 'Homeowners, builders and HVAC contractors',
    updated: 'July 2026',
    readingLevel: 'Grade 8',
    figure: 'duct',
    summary:
      'Heating and cooling ducts have to be tested for leaks. We accept the test done after construction is finished, not the one done at rough-in. If every duct is inside the heated part of the house, you may not need a test at all — but you must tell us that on the application.',
    sections: [
      {
        heading: 'What the rule says',
        paragraphs: [
          'Ducts must be tested and the leakage must stay at or below 4.0 CFM25 per 100 square feet of conditioned floor area. “CFM25” is how much air escapes when the duct system is held at a set pressure.',
          'The test can be done at two points in construction: at rough-in, or after the house is finished. Montgomery County accepts the post-construction result.'
        ]
      },
      {
        heading: 'When you are exempt',
        paragraphs: [
          'If the air handler and every duct sit entirely inside the heated and cooled part of the house, no test is required. Ducts in an unconditioned attic, crawlspace or garage do not qualify.',
          'The intake form asks this directly. Answer yes and the exemption is recorded on your file, so nobody asks you for a test later.'
        ]
      },
      {
        heading: 'What you need to send us',
        list: [
          'The test report, with the test stage clearly marked as post-construction.',
          'The CFM25 result and the conditioned floor area used in the calculation.',
          'Or, if exempt: a note on the mechanical plan stating that all ducts and the air handler are within conditioned space.'
        ]
      }
    ],
    steps: [
      { title: 'Check whether you are exempt', body: 'Look at where the air handler and ducts actually sit. If all of it is inside the heated envelope, say so on the application.' },
      { title: 'Schedule the right test', body: 'If you do need a test, book the post-construction test. A rough-in report will be sent back.' },
      { title: 'Seal the usual suspects', body: 'Most leaks are at the plenum joints, boot-to-floor connections and the return side. Mastic works better than tape.' },
      { title: 'Send the report', body: 'Include the test stage, the result and the floor area used. Missing the test stage is the most common reason for a rejection here.' }
    ],
    faqs: [
      { q: 'My tester gave me a rough-in number. Can you use it?', a: 'No. We need the post-construction result. Ask your tester to return after the house is finished.' },
      { q: 'What if part of the duct run is in the garage?', a: 'Then the exemption does not apply and a test is required.' },
      { q: 'Can the same person do the blower door and duct test?', a: 'Yes, and most testers do both in one visit. It usually costs less than two separate trips.' }
    ],
    contact: 'Residential Energy Code Review · 240-777-0311 · energycode@montgomerycountymd.gov'
  }
];
