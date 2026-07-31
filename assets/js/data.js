/* ==========================================================================
   Mock data — Energy Code Data Intake & Reporting Tool (frontend demo)
   Nothing here is live. No API calls, no persistence. Values are
   representative samples used to demonstrate screen behavior.
   ========================================================================== */

const PROJECT_TYPES = [
  'Commercial – New Construction',
  'Commercial – Alteration',
  'Residential – New Construction',
  'Residential – Addition / Alteration'
];

const CODE_CYCLES = ['2015 IECC', '2018 IECC', '2021 IECC', '2024 IECC (proposed)'];

const COMPLIANCE_PATHS = ['Performance', 'Prescriptive'];

const STATUS_META = {
  compliant: { label: 'Compliant',   icon: 'check-circle', cls: 'compliant' },
  review:    { label: 'Needs review', icon: 'alert',        cls: 'review' },
  rejected:  { label: 'Rejected',     icon: 'x-circle',     cls: 'rejected' }
};

/* Code sections referenced across the demo (IECC numbering). */
const CODE_SECTIONS = {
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
const SAMPLE_PERMITS = [
  {
    id: 'BP-2026-04188', address: '8720 Georgia Ave, Silver Spring',
    projectType: 'Commercial – New Construction', codeCycle: '2021 IECC',
    path: 'Performance', submitted: '2026-07-21', reviewer: 'A. Whitfield',
    status: 'review', area: 84500, sections: ['C403.1.1'],
    metrics: { energyCostSavings: 6.5, envelopeUA: 0.052, hvacEff: 'VRF, 12.4 IEER', lpd: 0.61, blowerDoor: null, ductLeak: null },
    note: 'Load calculations submitted without outdoor design conditions; comment issued.'
  },
  {
    id: 'BP-2026-04102', address: '212 Ritchie Pkwy, Rockville',
    projectType: 'Residential – New Construction', codeCycle: '2021 IECC',
    path: 'Prescriptive', submitted: '2026-07-09', reviewer: 'M. Okafor',
    status: 'compliant', area: 3480, sections: [],
    metrics: { energyCostSavings: null, envelopeUA: 0.045, hvacEff: '96 AFUE / 16 SEER2', lpd: null, blowerDoor: 2.6, ductLeak: 3.1 },
    note: 'Blower door and duct leakage reports attached at intake.'
  },
  {
    id: 'BP-2026-03974', address: '4550 Montgomery Ave, Bethesda',
    projectType: 'Commercial – Alteration', codeCycle: '2021 IECC',
    path: 'Prescriptive', submitted: '2026-06-30', reviewer: 'D. Fenwick',
    status: 'rejected', area: 12200, sections: ['C405.2.1', 'C402.5.1'],
    metrics: { energyCostSavings: null, envelopeUA: 0.068, hvacEff: 'RTU, 11.2 IEER', lpd: 0.88, blowerDoor: null, ductLeak: null },
    note: 'Lighting control narrative missing for open office; air barrier detail not shown at roof/wall joint.'
  },
  {
    id: 'BP-2026-03901', address: '19100 Wisteria Dr, Germantown',
    projectType: 'Residential – Addition / Alteration', codeCycle: '2021 IECC',
    path: 'Prescriptive', submitted: '2026-06-22', reviewer: 'S. Delgado',
    status: 'compliant', area: 940, sections: [],
    metrics: { energyCostSavings: null, envelopeUA: 0.048, hvacEff: 'Existing system reused', lpd: null, blowerDoor: 3.4, ductLeak: 3.8 },
    note: 'Addition under 1,000 sq ft; envelope-only review.'
  },
  {
    id: 'BP-2026-03855', address: '11301 Georgia Ave, Wheaton',
    projectType: 'Commercial – New Construction', codeCycle: '2021 IECC',
    path: 'Performance', submitted: '2026-06-11', reviewer: 'A. Whitfield',
    status: 'compliant', area: 156000, sections: [],
    metrics: { energyCostSavings: 11.2, envelopeUA: 0.041, hvacEff: 'Chilled water, 0.55 kW/ton', lpd: 0.54, blowerDoor: null, ductLeak: null },
    note: 'Whole-building energy model exceeds baseline by 11.2%.'
  },
  {
    id: 'BP-2026-03720', address: '7500 Maple Ave, Takoma Park',
    projectType: 'Residential – Addition / Alteration', codeCycle: '2018 IECC',
    path: 'Prescriptive', submitted: '2026-05-28', reviewer: 'M. Okafor',
    status: 'review', area: 620, sections: ['R402.4.1.2'],
    metrics: { energyCostSavings: null, envelopeUA: 0.055, hvacEff: 'Ductless mini-split, 18 SEER2', lpd: null, blowerDoor: null, ductLeak: null },
    note: 'Air leakage test result not provided; visual inspection option not documented.'
  },
  {
    id: 'BP-2026-03688', address: '1500 Research Blvd, Rockville',
    projectType: 'Commercial – Alteration', codeCycle: '2021 IECC',
    path: 'Prescriptive', submitted: '2026-05-19', reviewer: 'D. Fenwick',
    status: 'compliant', area: 8600, sections: [],
    metrics: { energyCostSavings: null, envelopeUA: 0.060, hvacEff: 'VAV reheat, 12.0 IEER', lpd: 0.66, blowerDoor: null, ductLeak: null },
    note: 'Tenant fit-out; lighting power 22% below allowance.'
  },
  {
    id: 'BP-2026-03502', address: '2803 Olney Sandy Spring Rd, Olney',
    projectType: 'Residential – New Construction', codeCycle: '2021 IECC',
    path: 'Performance', submitted: '2026-05-06', reviewer: 'S. Delgado',
    status: 'rejected', area: 4120, sections: ['R403.3.5', 'R402.4.1.2'],
    metrics: { energyCostSavings: 4.1, envelopeUA: 0.050, hvacEff: '95 AFUE / 15 SEER2', lpd: null, blowerDoor: 5.4, ductLeak: 6.2 },
    note: 'Duct leakage 6.2 CFM25/100 sq ft exceeds limit; blower door 5.4 ACH50 above the 3.0 threshold.'
  },
  {
    id: 'BP-2026-03410', address: '9200 Old Georgetown Rd, Bethesda',
    projectType: 'Commercial – New Construction', codeCycle: '2021 IECC',
    path: 'Performance', submitted: '2026-04-24', reviewer: 'A. Whitfield',
    status: 'compliant', area: 61000, sections: [],
    metrics: { energyCostSavings: 8.7, envelopeUA: 0.044, hvacEff: 'Heat pump, 3.4 COP', lpd: 0.58, blowerDoor: null, ductLeak: null },
    note: 'Commissioning plan included with permit set.'
  },
  {
    id: 'BP-2026-03277', address: '640 Hungerford Dr, Rockville',
    projectType: 'Commercial – Alteration', codeCycle: '2018 IECC',
    path: 'Prescriptive', submitted: '2026-04-13', reviewer: 'D. Fenwick',
    status: 'review', area: 5400, sections: ['C405.3'],
    metrics: { energyCostSavings: null, envelopeUA: 0.071, hvacEff: 'Existing RTU reused', lpd: 0.79, blowerDoor: null, ductLeak: null },
    note: 'Exterior lighting schedule missing wattage for canopy fixtures.'
  },
  {
    id: 'BP-2026-03104', address: '18330 Clarksburg Rd, Clarksburg',
    projectType: 'Residential – New Construction', codeCycle: '2021 IECC',
    path: 'Prescriptive', submitted: '2026-03-30', reviewer: 'M. Okafor',
    status: 'compliant', area: 3910, sections: [],
    metrics: { energyCostSavings: null, envelopeUA: 0.046, hvacEff: 'Heat pump, 9.0 HSPF2', lpd: null, blowerDoor: 2.1, ductLeak: 2.4 },
    note: 'All ducts inside conditioned space.'
  },
  {
    id: 'BP-2026-02988', address: '3701 University Blvd, Kensington',
    projectType: 'Residential – Addition / Alteration', codeCycle: '2018 IECC',
    path: 'Prescriptive', submitted: '2026-03-17', reviewer: 'S. Delgado',
    status: 'rejected', area: 780, sections: ['R404.1'],
    metrics: { energyCostSavings: null, envelopeUA: 0.058, hvacEff: 'Existing system reused', lpd: null, blowerDoor: 3.9, ductLeak: 4.4 },
    note: 'High-efficacy lighting fraction not documented; fixture schedule omitted.'
  },
  {
    id: 'BP-2026-02840', address: '12500 Middlebrook Rd, Germantown',
    projectType: 'Commercial – New Construction', codeCycle: '2018 IECC',
    path: 'Performance', submitted: '2026-02-26', reviewer: 'A. Whitfield',
    status: 'compliant', area: 42800, sections: [],
    metrics: { energyCostSavings: 7.8, envelopeUA: 0.049, hvacEff: 'RTU, 13.1 IEER', lpd: 0.63, blowerDoor: null, ductLeak: null },
    note: 'Energy model reviewed and accepted on first submission.'
  },
  {
    id: 'BP-2026-02713', address: '10400 Connecticut Ave, Kensington',
    projectType: 'Commercial – Alteration', codeCycle: '2018 IECC',
    path: 'Prescriptive', submitted: '2026-02-10', reviewer: 'D. Fenwick',
    status: 'rejected', area: 3200, sections: ['C405.2.1'],
    metrics: { energyCostSavings: null, envelopeUA: 0.065, hvacEff: 'Existing system reused', lpd: 0.94, blowerDoor: null, ductLeak: null },
    note: 'No occupancy sensors shown in conference and storage rooms.'
  },
  {
    id: 'BP-2026-02551', address: '9601 Falls Rd, Potomac',
    projectType: 'Residential – New Construction', codeCycle: '2018 IECC',
    path: 'Performance', submitted: '2026-01-27', reviewer: 'M. Okafor',
    status: 'compliant', area: 5240, sections: [],
    metrics: { energyCostSavings: 9.4, envelopeUA: 0.043, hvacEff: 'Geothermal, 4.1 COP', lpd: null, blowerDoor: 1.8, ductLeak: 2.0 },
    note: 'HERS-rated design; rater report attached.'
  },
  {
    id: 'BP-2026-02390', address: '15825 Shady Grove Rd, Gaithersburg',
    projectType: 'Commercial – New Construction', codeCycle: '2018 IECC',
    path: 'Prescriptive', submitted: '2026-01-08', reviewer: 'A. Whitfield',
    status: 'review', area: 27400, sections: ['C402.5.1'],
    metrics: { energyCostSavings: null, envelopeUA: 0.056, hvacEff: 'RTU, 12.6 IEER', lpd: 0.69, blowerDoor: null, ductLeak: null },
    note: 'Air barrier continuity at the foundation/wall interface needs a detail.'
  },
  {
    id: 'BP-2025-02201', address: '3820 International Dr, Silver Spring',
    projectType: 'Commercial – Alteration', codeCycle: '2018 IECC',
    path: 'Prescriptive', submitted: '2025-12-15', reviewer: 'D. Fenwick',
    status: 'compliant', area: 9100, sections: [],
    metrics: { energyCostSavings: null, envelopeUA: 0.062, hvacEff: 'VAV, 11.8 IEER', lpd: 0.71, blowerDoor: null, ductLeak: null },
    note: 'Lighting controls narrative provided at intake.'
  },
  {
    id: 'BP-2025-02044', address: '26100 Ridge Rd, Damascus',
    projectType: 'Residential – New Construction', codeCycle: '2018 IECC',
    path: 'Prescriptive', submitted: '2025-11-20', reviewer: 'S. Delgado',
    status: 'review', area: 2960, sections: ['R403.5.3'],
    metrics: { energyCostSavings: null, envelopeUA: 0.051, hvacEff: '95 AFUE / 15 SEER2', lpd: null, blowerDoor: 2.9, ductLeak: 3.5 },
    note: 'Hot water pipe insulation R-value not called out on plumbing riser.'
  }
];

/* ------------------------------------------------------ monthly aggregates -- */
/* Compliance rate at first review, by project category (percent). */
const TREND_MONTHS = [
  '2025-08','2025-09','2025-10','2025-11','2025-12',
  '2026-01','2026-02','2026-03','2026-04','2026-05','2026-06','2026-07'
];

const TREND_SERIES = [
  { key: 'cnc', name: 'Commercial – new construction', color: 'var(--series-1)', hex: '#2a78d6',
    values: [78, 80, 79, 82, 84, 83, 86, 85, 88, 89, 90, 91] },
  { key: 'calt', name: 'Commercial – alterations', color: 'var(--series-2)', hex: '#eb6834',
    values: [66, 68, 65, 70, 69, 72, 71, 74, 73, 76, 78, 79] },
  { key: 'res', name: 'Residential', color: 'var(--series-3)', hex: '#1baf7a',
    values: [84, 85, 83, 86, 88, 87, 89, 90, 89, 91, 92, 93] }
];

/* Permit volume by month and review outcome (whole department). */
const VOLUME_BY_MONTH = [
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
const TOP_REJECTED = [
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
const RATE_BY_TYPE = [
  { name: 'Residential – new construction',      rate: 93 },
  { name: 'Commercial – new construction',       rate: 91 },
  { name: 'Residential – addition / alteration', rate: 88 },
  { name: 'Commercial – alteration',             rate: 79 }
];

/* System status widget (mock telemetry). */
const SYSTEM_STATUS = {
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

const DASHBOARD_STATS = {
  permitsProcessed: 1284,
  permitsDelta: '+142 vs. prior quarter',
  complianceRate: 87.4,
  complianceDelta: 3.1,
  avgReviewDays: 4.2,
  reviewDelta: -0.8,
  openItems: 46
};
