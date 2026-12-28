/* ==========================================================================
   IRS Form 1040 (2026) — Interactive Learning Replica (Phase 1 + Phase 2)
   - Field helpers (tint toggle, clear, print, Filing Status mutual exclusion,
     SSN/Routing/Account/PIN/IP-PIN auto-advance)
   - Color-coded section legend + interactive group highlighting
   - Inline Source Capsules (e.g., W-2, 1099-R, Sch. A, Sch. C, Sch. 1/2/3)
   - Interactive "Where Does It Go?" Schedule Quick-Filter Bar
   - Hover/focus tooltips for every line & major section
   ========================================================================== */

(function () {
  "use strict";

  // --------------------------------------------------------------------------
  // Color Group Definitions
  // --------------------------------------------------------------------------
  const GROUPS = {
    income: {
      label: "Income",
      color: "#1d6fb8",
      summary: "Lines 1a–9 add up all taxable income sources (wages, tips, interest, dividends, retirement, Social Security, capital gains, and Schedule 1 income) to reach Total Income (Line 9)."
    },
    adjustments: {
      label: "Adjustments",
      color: "#0f766e",
      summary: "Line 10 subtracts 'above-the-line' adjustments from Schedule 1, Part II (e.g., student loan interest, educator expenses, HSA, self-employment tax deduction)."
    },
    agi: {
      label: "AGI",
      color: "#4338ca",
      summary: "Adjusted Gross Income (Lines 11a & 11b) = Total Income − Adjustments. AGI is the key benchmark that determines eligibility for many deductions and credits."
    },
    deductions: {
      label: "Deductions",
      color: "#b45309",
      summary: "Lines 12a–14 reduce AGI using either the Standard Deduction or Itemized Deductions (Schedule A), plus non-itemizer charitable deduction, Schedule 1-A deductions, and QBI deduction."
    },
    "taxable-income": {
      label: "Taxable Income",
      color: "#7e22ce",
      summary: "Line 15 = AGI − Total Deductions (minimum $0). This is the exact dollar amount used to look up or calculate your regular income tax."
    },
    tax: {
      label: "Tax",
      color: "#b91c1c",
      summary: "Lines 16–18 calculate tax before credits; Lines 22–24c subtract nonrefundable credits and add other taxes (such as self-employment tax from Schedule 2) to get Total Tax."
    },
    "nonrefundable-credits": {
      label: "Nonrefundable Credits",
      color: "#047857",
      summary: "Lines 19–21 reduce your tax dollar-for-dollar, but only down to $0 — any unused excess cannot produce a refund on its own."
    },
    payments: {
      label: "Payments",
      color: "#334155",
      summary: "Lines 25a–26 & 33 track taxes already paid in through federal withholding (W-2, 1099, other forms) and estimated tax payments."
    },
    "refundable-credits": {
      label: "Refundable Credits",
      color: "#15803d",
      summary: "Lines 27a–32c act like payments: even if your tax is $0, eligible refundable credits (EIC, ACTC, AOTC, adoption credit) can generate a refund."
    },
    refund: {
      label: "Refund",
      color: "#0369a1",
      summary: "Lines 34–36 appear when Total Payments (Line 33) exceed Total Tax (Line 24c). Taxpayers can receive a direct deposit/check refund or apply it to 2027 estimated tax."
    },
    "amount-owed": {
      label: "Amount You Owe",
      color: "#c2410c",
      summary: "Lines 37–38 appear when Total Tax (Line 24c) exceeds Total Payments (Line 33). Line 38 reports any estimated tax penalty."
    }
  };

  // --------------------------------------------------------------------------
  // "Where Does It Go?" Schedule & Key Form Directory
  // --------------------------------------------------------------------------
  const SCHEDULES = {
    "sch-a": {
      label: "Sch. A",
      path: "Sch. A → Line 12e",
      lines: ["12e"],
      bg: "#fef3c7", border: "#fcd34d", fg: "#92400e",
      summary: "Itemized Deductions (mortgage interest, state/local taxes, medical expenses, charitable donations). Only used when larger than the Standard Deduction."
    },
    "sch-b": {
      label: "Sch. B",
      path: "Sch. B → Lines 2b & 3b",
      lines: ["2a-2b", "3a-3b"],
      bg: "#fef3c7", border: "#fcd34d", fg: "#92400e",
      summary: "Interest & Ordinary Dividends (required if taxable interest or ordinary dividends exceed $1,500, or if you have foreign accounts/trusts)."
    },
    "sch-c": {
      label: "Sch. C",
      path: "Sch. C → Sch. 1 Pt I → Line 8 (+ SE → 23, QBI → 13b)",
      lines: ["8", "10", "13b", "23"],
      bg: "#fef3c7", border: "#f59e0b", fg: "#78350f",
      summary: "Business Profit or Loss (self-employed / gig / 1099-NEC). Net profit goes through Schedule 1 to Line 8, SE tax goes to Line 23, ½ SE tax adjustment goes to Line 10, and QBI deduction may apply on Line 13b."
    },
    "sch-d": {
      label: "Sch. D",
      path: "Sch. D / 8949 → Line 7a",
      lines: ["7a", "7b"],
      bg: "#fef3c7", border: "#fcd34d", fg: "#92400e",
      summary: "Capital Gains & Losses from selling stocks, crypto/digital assets, bonds, or property. Flows directly into Line 7a."
    },
    "sch-ef": {
      label: "Sch. E / F",
      path: "Sch. E / F → Sch. 1 Pt I → Line 8",
      lines: ["8"],
      bg: "#fef3c7", border: "#fcd34d", fg: "#92400e",
      summary: "Rental properties, royalties, K-1 partnerships/S-corps (Sch. E) and farm income (Sch. F) both flow into Schedule 1, Part I → Form 1040, Line 8."
    },
    "sch-1": {
      label: "Sch. 1",
      path: "Pt I → Line 8 · Pt II → Line 10",
      lines: ["8", "10"],
      bg: "#e0e7ff", border: "#a5b4fc", fg: "#312e81",
      summary: "Additional Income & Adjustments: Part I (unemployment, Sch. C/E/F, gambling, alimony) flows to Line 8. Part II (IRA, student loan interest, HSA, educator expenses) flows to Line 10."
    },
    "sch-1a": {
      label: "Sch. 1-A",
      path: "Sch. 1-A line 44 → Line 13a",
      lines: ["13a"],
      bg: "#e0e7ff", border: "#a5b4fc", fg: "#312e81",
      summary: "Additional deductions brought over from Schedule 1-A, line 44 onto Form 1040, Line 13a (reduces AGI toward Taxable Income)."
    },
    "sch-2": {
      label: "Sch. 2",
      path: "Pt I → Line 17 · Pt II → Line 23",
      lines: ["17", "23"],
      bg: "#fee2e2", border: "#fca5a5", fg: "#7f1d1d",
      summary: "Additional Taxes: Part I (AMT, excess APTC repayment) goes to Line 17 before credits. Part II (self-employment tax, early withdrawal penalty, Additional Medicare Tax) goes to Line 23."
    },
    "sch-3": {
      label: "Sch. 3",
      path: "Pt I → Line 20 · Pt II → Line 31",
      lines: ["20", "31"],
      bg: "#dcfce7", border: "#86efac", fg: "#14532d",
      summary: "Additional Credits & Payments: Part I (nonrefundable: foreign tax, dependent care, education, saver's) goes to Line 20. Part II (refundable: net PTC, Form 4868 extension payment) goes to Line 31."
    },
    "sch-3a": {
      label: "Sch. 3-A",
      path: "Sch. 3-A → Line 32b",
      lines: ["27a", "28", "29", "30", "32b"],
      bg: "#dcfce7", border: "#86efac", fg: "#14532d",
      summary: "Required when claiming EIC (27a), ACTC (28), refundable AOTC (29), or refundable adoption credit (30). Subtracts on Line 32b."
    },
    "sch-8812": {
      label: "Sch. 8812",
      path: "CTC/ODC → Line 19 · ACTC → Line 28",
      lines: ["19", "28"],
      bg: "#dcfce7", border: "#86efac", fg: "#14532d",
      summary: "Credits for Qualifying Children & Other Dependents: calculates the nonrefundable portion (Line 19) and refundable Additional Child Tax Credit (Line 28)."
    },
    "sch-eic": {
      label: "Sch. EIC",
      path: "Sch. EIC → Line 27a",
      lines: ["27a"],
      bg: "#dcfce7", border: "#86efac", fg: "#14532d",
      summary: "Earned Income Credit qualifying child information sheet supporting Line 27a."
    },
    "sch-se": {
      label: "Sch. SE",
      path: "SE Tax → Sch. 2 → Line 23 (½ → Line 10)",
      lines: ["10", "23", "27b"],
      bg: "#fee2e2", border: "#fca5a5", fg: "#7f1d1d",
      summary: "Self-Employment Tax (Social Security & Medicare for self-employed filers). Total SE tax goes via Schedule 2 to Line 23; half is deducted via Schedule 1 on Line 10."
    },
    "f8863": {
      label: "Form 8863",
      path: "Nonref. → Sch. 3 → Line 20 · Ref. → Line 29",
      lines: ["20", "29"],
      bg: "#f3e8ff", border: "#d8b4fe", fg: "#581c87",
      summary: "Education Credits (American Opportunity & Lifetime Learning). Nonrefundable part flows via Schedule 3 to Line 20; refundable AOTC (up to $1,000) goes directly to Line 29."
    },
    "f8839": {
      label: "Form 8839",
      path: "Benefits → 1f · Ref. Credit → 30",
      lines: ["1f", "30"],
      bg: "#f3e8ff", border: "#d8b4fe", fg: "#581c87",
      summary: "Qualified Adoption Expenses: taxable employer benefits go to Line 1f; refundable adoption credit goes to Line 30."
    },
    "f8995": {
      label: "Form 8995",
      path: "QBI Deduction → Line 13b",
      lines: ["13b"],
      bg: "#f3e8ff", border: "#d8b4fe", fg: "#581c87",
      summary: "Qualified Business Income (Section 199A) Deduction — up to 20% deduction for eligible sole proprietors, partnerships, S-corps, and rentals."
    }
  };

  // --------------------------------------------------------------------------
  // Inline Source Capsules Shown Directly on Form 1040 Rows
  // Each entry: { text, kind, sched? }
  // kind: "doc" | "sch-letter" | "sch-num" | "credit" | "form" | "tax" | "calc"
  // --------------------------------------------------------------------------
  const LINE_PILLS = {
    "1a": [{ text: "W-2 Box 1", kind: "doc" }],
    "1b": [{ text: "No W-2", kind: "doc" }],
    "1c": [{ text: "Form 4137", kind: "form" }],
    "1d": [{ text: "Medicaid", kind: "doc" }],
    "1e": [{ text: "Form 2441", kind: "form" }],
    "1f": [{ text: "Form 8839", kind: "form", sched: "f8839" }],
    "1g": [{ text: "Form 8919", kind: "form" }],
    "1i": [{ text: "W-2 Code Q", kind: "doc" }],
    "1z": [{ text: "Σ 1a–1h", kind: "calc" }],
    "2a-2b": [{ text: "1099-INT", kind: "doc" }, { text: "Sch. B", kind: "sch-letter", sched: "sch-b" }],
    "3a-3b": [{ text: "1099-DIV", kind: "doc" }, { text: "Sch. B", kind: "sch-letter", sched: "sch-b" }],
    "4a-4b": [{ text: "1099-R", kind: "doc" }],
    "5a-5b": [{ text: "1099-R", kind: "doc" }],
    "6a-6b": [{ text: "SSA-1099", kind: "doc" }],
    "7a": [{ text: "Sch. D / 8949", kind: "sch-letter", sched: "sch-d" }],
    "8": [{ text: "Sch. 1 Pt I", kind: "sch-num", sched: "sch-1" }, { text: "C/E/F", kind: "sch-letter", sched: "sch-c" }],
    "9": [{ text: "Total Income", kind: "calc" }],
    "10": [{ text: "Sch. 1 Pt II", kind: "sch-num", sched: "sch-1" }, { text: "½ SE", kind: "tax", sched: "sch-se" }],
    "11a": [{ text: "9 − 10 = AGI", kind: "calc" }],
    "11b": [{ text: "From 11a", kind: "calc" }],
    "12e": [{ text: "Std or Sch. A", kind: "sch-letter", sched: "sch-a" }],
    "13a": [{ text: "Sch. 1-A", kind: "sch-num", sched: "sch-1a" }],
    "13b": [{ text: "Form 8995", kind: "form", sched: "f8995" }],
    "14": [{ text: "Σ 12e–13b", kind: "calc" }],
    "15": [{ text: "11b − 14", kind: "calc" }],
    "16": [{ text: "Tax Table", kind: "tax" }],
    "17": [{ text: "Sch. 2 Pt I", kind: "tax", sched: "sch-2" }],
    "18": [{ text: "16 + 17", kind: "calc" }],
    "19": [{ text: "Sch. 8812", kind: "credit", sched: "sch-8812" }],
    "20": [{ text: "Sch. 3 Pt I", kind: "credit", sched: "sch-3" }],
    "21": [{ text: "19 + 20", kind: "calc" }],
    "22": [{ text: "18 − 21", kind: "calc" }],
    "23": [{ text: "Sch. 2 Pt II", kind: "tax", sched: "sch-2" }, { text: "SE Tax", kind: "tax", sched: "sch-se" }],
    "24a": [{ text: "22 + 23", kind: "calc" }],
    "24b": [{ text: "Form 1062", kind: "form" }],
    "24c": [{ text: "Final Tax", kind: "tax" }],
    "25a": [{ text: "W-2 Box 2", kind: "doc" }],
    "25b": [{ text: "1099s", kind: "doc" }],
    "25c": [{ text: "W-2G / 8959", kind: "doc" }],
    "25d": [{ text: "Σ 25a–25c", kind: "calc" }],
    "26": [{ text: "1040-ES", kind: "doc" }],
    "27a": [{ text: "Sch. EIC", kind: "credit", sched: "sch-eic" }],
    "28": [{ text: "Sch. 8812", kind: "credit", sched: "sch-8812" }],
    "29": [{ text: "Form 8863", kind: "form", sched: "f8863" }],
    "30": [{ text: "Form 8839", kind: "form", sched: "f8839" }],
    "31": [{ text: "Sch. 3 Pt II", kind: "credit", sched: "sch-3" }],
    "32a": [{ text: "Σ 27a–31", kind: "calc" }],
    "32b": [{ text: "Sch. 3-A", kind: "credit", sched: "sch-3a" }],
    "32c": [{ text: "32a − 32b", kind: "calc" }],
    "33": [{ text: "Total Paid", kind: "calc" }],
    "34": [{ text: "33 − 24c", kind: "calc" }],
    "35a": [{ text: "Form 8888", kind: "form" }],
    "36": [{ text: "→ 2027 L26", kind: "calc" }],
    "37": [{ text: "24c − 33", kind: "tax" }],
    "38": [{ text: "Form 2210", kind: "form" }]
  };

  // --------------------------------------------------------------------------
  // Tooltip Knowledge Base (Form 1040 — Tax Year 2026)
  // --------------------------------------------------------------------------
  const LINE_INFO = {
    "1a": {
      title: "Line 1a — Wages from Form(s) W-2, Box 1",
      group: "income",
      desc: "Total taxable wages, salaries, and tips reported in Box 1 of all Forms W-2 issued by employers.",
      flow: "Adds into Line 1z (Total earned/wage income) → Line 9.",
      forms: "Form(s) W-2, Box 1",
      tip: "Verify taxpayers add Box 1 from ALL W-2s (including spouse's W-2 on a joint return)."
    },
    "1b": {
      title: "Line 1b — Household Employee Wages Not on W-2",
      group: "income",
      desc: "Wages earned as a household employee (e.g., nanny, caregiver, housekeeper) when the employer wasn't required to issue a W-2.",
      flow: "Adds into Line 1z → Line 9.",
      forms: "No W-2 issued",
      tip: "Common if wages from a single household employer were below the annual W-2 threshold."
    },
    "1c": {
      title: "Line 1c — Tip Income Not Reported on Line 1a",
      group: "income",
      desc: "Unreported tips or allocated tips from W-2 Box 8 that were not included in W-2 Box 1.",
      flow: "Adds into Line 1z → Line 9.",
      forms: "Form 4137",
      tip: "Tip income ≥ $20 in a month must be reported even if not on the W-2."
    },
    "1d": {
      title: "Line 1d — Medicaid Waiver Payments Not on W-2",
      group: "income",
      desc: "Certain Medicaid waiver payments (difficulty-of-care payments) received for caring for someone in your home.",
      flow: "Adds into Line 1z → Line 9 (unless excluded on Schedule 1).",
      forms: "Schedule 1 (if excluding)",
      tip: "Taxpayers can exclude qualified payments as nontaxable yet still elect whether to include them for EIC/ACTC."
    },
    "1e": {
      title: "Line 1e — Taxable Dependent Care Benefits",
      group: "income",
      desc: "Employer-provided dependent care benefits that exceeded the excludable limit and became taxable.",
      flow: "Adds into Line 1z → Line 9.",
      forms: "Form 2441, line 26",
      tip: "Shown in Box 10 of Form W-2 before being calculated on Form 2441."
    },
    "1f": {
      title: "Line 1f — Employer-Provided Adoption Benefits",
      group: "income",
      desc: "Taxable portion of adoption assistance benefits paid by an employer.",
      flow: "Adds into Line 1z → Line 9.",
      forms: "Form 8839, line 31",
      tip: "Check Box 12 code T on Form W-2."
    },
    "1g": {
      title: "Line 1g — Wages from Form 8919",
      group: "income",
      desc: "Uncollected Social Security/Medicare wages for workers who believe they were misclassified as independent contractors instead of employees.",
      flow: "Adds into Line 1z → Line 9.",
      forms: "Form 8919, line 6",
      tip: "Usually paired with Form SS-8 determination request."
    },
    "1h": {
      title: "Line 1h — Other Earned Income",
      group: "income",
      desc: "Miscellaneous earned income not fitting on 1a–1g (e.g., certain scholarships/fellowships not on W-2, strike/lockout benefits, taxable disability).",
      flow: "Adds into Line 1z → Line 9.",
      forms: "Write type & amount on the line",
      tip: "Always check the label written on Line 1h when reviewing amended returns or notices."
    },
    "1i": {
      title: "Line 1i — Nontaxable Combat Pay Election",
      group: "income",
      desc: "Optional election to include nontaxable military combat pay (W-2 Box 12, code Q) when calculating EIC. It is NOT added to taxable income.",
      flow: "Stays in the inner box; NOT included in Line 1z.",
      forms: "Form W-2, Box 12 code Q",
      tip: "This is an 'informational/election' box — notice it is excluded from Line 1z!"
    },
    "1z": {
      title: "Line 1z — Total Lines 1a through 1h",
      group: "income",
      desc: "Subtotal of all wage and earned income entries on Lines 1a through 1h.",
      flow: "Line 1z = 1a + 1b + 1c + 1d + 1e + 1f + 1g + 1h → Feeds into Line 9.",
      forms: "Form 1040 subtotal",
      tip: "Never include Line 1i (combat pay election) in Line 1z."
    },
    "2a-2b": {
      title: "Lines 2a & 2b — Interest Income",
      group: "income",
      desc: "2a reports tax-exempt interest (e.g., municipal bonds) for information and certain calculations; 2b reports taxable interest (bank accounts, CDs, Treasury bills).",
      flow: "Only Line 2b feeds into Line 9 (Total Income).",
      forms: "Form 1099-INT, Schedule B",
      tip: "Line 2a isn't taxed directly, but it still affects how much Social Security (Line 6b) is taxable."
    },
    "3a-3b": {
      title: "Lines 3a & 3b — Dividends",
      group: "income",
      desc: "3a is the subset of Ordinary Dividends (3b) that qualify for lower long-term capital gains tax rates. 3b is total ordinary dividends.",
      flow: "Only Line 3b feeds into Line 9 (Total Income).",
      forms: "Form 1099-DIV, Schedule B",
      tip: "Line 3a can never be larger than Line 3b — it is already included inside 3b."
    },
    "3c": {
      title: "Line 3c — Child's Dividends Indicator",
      group: "income",
      desc: "Indicates whether a qualifying child's dividends (reported using Form 8814) are included on Line 3a or Line 3b.",
      flow: "Informational checkbox (no dollar amount).",
      forms: "Form 8814",
      tip: "Check this indicator when reviewing returns that include a child's unearned income."
    },
    "4a-4b": {
      title: "Lines 4a & 4b — IRA Distributions",
      group: "income",
      desc: "4a shows the total gross amount distributed from IRAs (Traditional, Roth, etc.); 4b shows the taxable portion.",
      flow: "Only Line 4b feeds into Line 9 (Total Income).",
      forms: "Form 1099-R",
      tip: "A $0 on Line 4b is normal for a properly executed direct rollover or qualified Roth distribution."
    },
    "4c": {
      title: "Line 4c — IRA Distribution Checkboxes",
      group: "income",
      desc: "Flags special IRA treatments: (1) Rollover, (2) QCD (Qualified Charitable Distribution), or (3) Other code per instructions.",
      flow: "Explains why Line 4b may be less than Line 4a.",
      forms: "Form 1099-R",
      tip: "Essential for avoiding IRS automated underreporter notices (CP2000) when 4b < 4a."
    },
    "5a-5b": {
      title: "Lines 5a & 5b — Pensions and Annuities",
      group: "income",
      desc: "5a shows total gross pension/annuity distributions (e.g., 401(k), 403(b), government pensions); 5b shows the taxable amount.",
      flow: "Only Line 5b feeds into Line 9 (Total Income).",
      forms: "Form 1099-R",
      tip: "Use the Simplified Method Worksheet if Box 2a of Form 1099-R is blank or says 'taxable amount not determined'."
    },
    "5c": {
      title: "Line 5c — Pension / Annuity Checkboxes",
      group: "income",
      desc: "Flags special pension/annuity rules: (1) Rollover, (2) PSO (Public Safety Officer health insurance exclusion), or (3) Other.",
      flow: "Explains why Line 5b may be less than Line 5a.",
      forms: "Form 1099-R",
      tip: "PSO allows eligible retired public safety officers to exclude up to $3,000 used for health/LTC insurance."
    },
    "6a-6b": {
      title: "Lines 6a & 6b — Social Security Benefits",
      group: "income",
      desc: "6a shows total gross Social Security benefits received (SSA-1099 Box 5); 6b shows the taxable portion (0%, up to 50%, or up to 85%).",
      flow: "Only Line 6b feeds into Line 9 (Total Income).",
      forms: "Form SSA-1099, RRB-1099",
      tip: "Whether any benefit is taxable depends on 'provisional income' (AGI + tax-exempt interest + half of SS)."
    },
    "6c": {
      title: "Line 6c — Lump-Sum Election Method",
      group: "income",
      desc: "Check if the taxpayer received a prior-year Social Security lump-sum payment and elected to compute tax using the lump-sum method.",
      flow: "Affects Line 6b calculation.",
      forms: "IRS Pub. 915",
      tip: "Helps prevent artificially high tax when back-benefits are paid all in one year."
    },
    "6d": {
      title: "Line 6d — MFS Lived Apart All Year",
      group: "income",
      desc: "For Married Filing Separately taxpayers who lived apart from their spouse for the entire tax year — changes the Social Security base amount from $0.",
      flow: "Affects Line 6b calculation.",
      forms: "Form 1040 Instructions",
      tip: "Without checking this, up to 85% of SS benefits are taxable for MFS filers."
    },
    "7a": {
      title: "Line 7a — Capital Gain or (Loss)",
      group: "income",
      desc: "Net gain or loss from selling stocks, real estate, crypto/digital assets, or other capital property. Losses are entered in parentheses (e.g., (3,000)).",
      flow: "Adds into Line 9 (Total Income).",
      forms: "Schedule D, Form 8949",
      tip: "Net capital loss deduction is generally capped at $3,000 per year ($1,500 if MFS)."
    },
    "7b": {
      title: "Line 7b — Capital Gain Checkboxes",
      group: "income",
      desc: "Indicates if Schedule D is not required (e.g., only capital gain distributions) or if the amount includes a child's capital gain/loss.",
      flow: "Informational checkboxes for Line 7a.",
      forms: "Form 1099-DIV, Form 8814",
      tip: "If 'Schedule D not required' is checked, tax is calculated using the Qualified Dividends and Capital Gain Tax Worksheet."
    },
    "8": {
      title: "Line 8 — Additional Income from Schedule 1",
      group: "income",
      desc: "Brings over all 'other' income types totaled on Schedule 1, Part I (Schedule C business, Schedule E rental/K-1, Schedule F farm, unemployment, gambling, prizes, alimony received).",
      flow: "Sch. C/E/F → Schedule 1, line 10 → Line 8 → Line 9.",
      forms: "Schedule 1 Part I, Sch. C, Sch. E, Sch. F",
      tip: "Whenever you ask 'where does Schedule C, E, F, or unemployment go?', the answer is Schedule 1 → Line 8!"
    },
    "9": {
      title: "Line 9 — Total Income",
      group: "income",
      desc: "The sum of all taxable income reported on Page 1.",
      flow: "Line 9 = 1z + 2b + 3b + 4b + 5b + 6b + 7a + 8.",
      forms: "Form 1040 Total Income",
      tip: "Notice the 'a' boxes (1i, 2a, 3a, 4a, 5a, 6a) are NEVER added into Line 9."
    },
    "10": {
      title: "Line 10 — Adjustments to Income",
      group: "adjustments",
      desc: "Above-the-line deductions totaled on Schedule 1, Part II (IRA deduction, student loan interest, HSA, half of SE tax, educator expenses).",
      flow: "Schedule 1, line 26 → Line 10 (subtracted from Line 9).",
      forms: "Schedule 1 Part II, Schedule SE",
      tip: "Taxpayers can claim these EVEN IF they take the Standard Deduction."
    },
    "11a": {
      title: "Line 11a — Adjusted Gross Income (AGI)",
      group: "agi",
      desc: "One of the most important numbers on the entire return. Many credits, phaseouts, and prior-year identity verification checks use AGI.",
      flow: "Line 11a = Line 9 − Line 10. Carries directly to Page 2, Line 11b.",
      forms: "Form 1040 AGI",
      tip: "For IRS authentication or e-file PIN checks, taxpayers often ask for 'prior-year AGI' — this is the number!"
    },
    "11b": {
      title: "Line 11b — AGI Carried from Page 1",
      group: "agi",
      desc: "Exact copy of Line 11a (Adjusted Gross Income) to begin the Page 2 tax calculation.",
      flow: "Line 11b = Line 11a. Minus Line 14 = Line 15 (Taxable Income).",
      forms: "Form 1040 Page 2",
      tip: "Always confirm Line 11b matches Line 11a when reviewing paper returns."
    },
    "12a": {
      title: "Line 12a — Can Be Claimed as a Dependent",
      group: "deductions",
      desc: "Check if someone else (e.g., a parent) can claim you or your spouse as a dependent. Changes your standard deduction calculation.",
      flow: "Determines Standard Deduction limit on Line 12e.",
      forms: "Standard Deduction Worksheet",
      tip: "Crucial check: marking this changes whether you get the full standard deduction or a reduced amount."
    },
    "12b-12c": {
      title: "Lines 12b & 12c — Special Standard Deduction Flags",
      group: "deductions",
      desc: "12b: MFS whose spouse itemizes on a separate return (standard deduction becomes $0). 12c: Dual-status alien (cannot claim standard deduction).",
      flow: "Limits Line 12e to itemized deductions (Schedule A).",
      forms: "Schedule A",
      tip: "If MFS and one spouse itemizes, the other spouse MUST also itemize."
    },
    "12d": {
      title: "Line 12d — Age & Blindness Checkboxes",
      group: "deductions",
      desc: "Checks whether you or your spouse were born before January 2, 1962 (age 65+) or are blind. Adds an extra standard deduction amount per checked box.",
      flow: "Increases Standard Deduction on Line 12e.",
      forms: "Standard Deduction Chart",
      tip: "Each checked box adds to the standard deduction only if NOT itemizing."
    },
    "12e": {
      title: "Line 12e — Standard or Itemized Deductions",
      group: "deductions",
      desc: "Enter the larger of the Standard Deduction ($16,100 Single/MFS, $32,200 MFJ/QSS, $24,150 HOH for 2026) or Itemized Deductions from Schedule A.",
      flow: "Schedule A → Line 12e → Adds into Line 14 (Total Deductions).",
      forms: "Schedule A",
      tip: "See the rounded 'Standard deduction for—' box in the left margin of Page 2."
    },
    "12f": {
      title: "Line 12f — Charitable Deduction for Non-Itemizers",
      group: "deductions",
      desc: "Eligible cash charitable contributions allowed for taxpayers who take the standard deduction (per 2026 Form 1040 rules).",
      flow: "Adds into Line 14 (Total Deductions).",
      forms: "Form 1040 Instructions",
      tip: "New/updated 2026 line — only available to non-itemizers."
    },
    "13a": {
      title: "Line 13a — Additional Deductions (Schedule 1-A)",
      group: "deductions",
      desc: "Additional deductions brought over from Schedule 1-A, line 44.",
      flow: "Schedule 1-A, line 44 → Line 13a → Adds into Line 14.",
      forms: "Schedule 1-A",
      tip: "Always check Schedule 1-A is attached if an amount appears on Line 13a."
    },
    "13b": {
      title: "Line 13b — Qualified Business Income (QBI) Deduction",
      group: "deductions",
      desc: "Section 199A deduction (up to 20% of qualified business income) for sole proprietors, partnerships, S corps, and certain trusts/estates.",
      flow: "Adds into Line 14 (Total Deductions).",
      forms: "Form 8995, Form 8995-A",
      tip: "Available whether taking the standard deduction or itemizing."
    },
    "14": {
      title: "Line 14 — Total Deductions",
      group: "deductions",
      desc: "Combines all Page 2 below-the-line deductions before calculating taxable income.",
      flow: "Line 14 = 12e + 12f + 13a + 13b → Subtracted from Line 11b.",
      forms: "Form 1040 subtotal",
      tip: "This is subtracted from AGI (Line 11b) to find Taxable Income (Line 15)."
    },
    "15": {
      title: "Line 15 — Taxable Income",
      group: "taxable-income",
      desc: "The exact income amount subjected to federal income tax rates. Cannot be less than $0.",
      flow: "Line 15 = Line 11b − Line 14 (if ≤ 0, enter -0-) → Used to compute Line 16.",
      forms: "Tax Table / Worksheet",
      tip: "Taxable Income is almost always lower than Total Income and AGI."
    },
    "16": {
      title: "Line 16 — Regular Income Tax",
      group: "tax",
      desc: "Income tax calculated from Line 15 using the IRS Tax Table, Tax Computation Worksheet, or capital gains worksheet. Checkboxes flag special forms (8814, 4972, or other).",
      flow: "Adds with Line 17 → Line 18.",
      forms: "Form 8814, Form 4972, Schedule D",
      tip: "This is tax BEFORE any credits are subtracted."
    },
    "17": {
      title: "Line 17 — Other Taxes from Schedule 2, Part I",
      group: "tax",
      desc: "Includes Alternative Minimum Tax (AMT) and excess advance premium tax credit repayment.",
      flow: "Schedule 2, line 3 → Line 17 → Adds into Line 18.",
      forms: "Schedule 2 Part I",
      tip: "AMT and APTC repayment go here (BEFORE nonrefundable credits)."
    },
    "18": {
      title: "Line 18 — Combined Tax Before Credits",
      group: "tax",
      desc: "Total of regular income tax plus Schedule 2, Part I taxes.",
      flow: "Line 18 = Line 16 + Line 17.",
      forms: "Form 1040 subtotal",
      tip: "Nonrefundable credits (Line 21) are subtracted from this amount."
    },
    "19": {
      title: "Line 19 — Child Tax Credit / Credit for Other Dependents",
      group: "nonrefundable-credits",
      desc: "Nonrefundable portion of the Child Tax Credit (CTC) and Credit for Other Dependents (ODC).",
      flow: "Adds with Line 20 → Line 21.",
      forms: "Schedule 8812",
      tip: "Any unused refundable portion of CTC moves to Line 28 (ACTC)."
    },
    "20": {
      title: "Line 20 — Additional Nonrefundable Credits",
      group: "nonrefundable-credits",
      desc: "Brings over nonrefundable credits totaled on Schedule 3, Part I (foreign tax credit, child & dependent care, education, retirement saver's, energy credits).",
      flow: "Schedule 3, line 8 → Line 20 → Adds into Line 21.",
      forms: "Schedule 3 Part I, Form 8863, Form 2441",
      tip: "Unlike deductions (which reduce income), credits reduce tax dollar-for-dollar."
    },
    "21": {
      title: "Line 21 — Total Nonrefundable Credits",
      group: "nonrefundable-credits",
      desc: "Total of all nonrefundable credits reducing tax before other taxes.",
      flow: "Line 21 = Line 19 + Line 20 → Subtracted from Line 18.",
      forms: "Form 1040 subtotal",
      tip: "Nonrefundable credits can only bring Line 22 down to $0 — never negative."
    },
    "22": {
      title: "Line 22 — Tax After Nonrefundable Credits",
      group: "tax",
      desc: "Remaining regular/AMT tax after subtracting nonrefundable credits. Minimum is $0.",
      flow: "Line 22 = Line 18 − Line 21 (if ≤ 0, enter -0-).",
      forms: "Form 1040 subtotal",
      tip: "Self-employment and other Schedule 2 Part II taxes are added AFTER this line."
    },
    "23": {
      title: "Line 23 — Additional Taxes (Schedule 2, Part II)",
      group: "tax",
      desc: "Includes self-employment tax (Schedule SE), early retirement withdrawal penalties (10%), Additional Medicare Tax, Net Investment Income Tax, and household employment taxes.",
      flow: "Schedule SE → Schedule 2, line 21 → Line 23 → Line 24a.",
      forms: "Schedule 2 Part II, Schedule SE",
      tip: "Even if Line 22 is $0, a self-employed taxpayer can still owe tax on Line 23!"
    },
    "24a": {
      title: "Line 24a — Total Tax",
      group: "tax",
      desc: "Taxpayer's primary total tax liability for the year.",
      flow: "Line 24a = Line 22 + Line 23 → Adds with Line 24b = Line 24c.",
      forms: "Form 1040 Total Tax",
      tip: "Compare this (and Line 24c) against Total Payments (Line 33) to see refund vs. balance due."
    },
    "24b": {
      title: "Line 24b — Amount from Form 1062, line 15",
      group: "tax",
      desc: "Additional amount carried over from Form 1062, line 15 (new 2026 Form 1040 line).",
      flow: "Adds with Line 24a → Line 24c.",
      forms: "Form 1062, line 15",
      tip: "Always check if Form 1062 is attached when an amount appears here."
    },
    "24c": {
      title: "Line 24c — Final Total Tax",
      group: "tax",
      desc: "Combined total tax liability compared directly against Total Payments (Line 33).",
      flow: "Line 24c = Line 24a + Line 24b.",
      forms: "Form 1040 final tax",
      tip: "If Line 33 > Line 24c → Refund (Line 34). If Line 24c > Line 33 → Amount You Owe (Line 37)."
    },
    "25": {
      title: "Line 25 — Federal Income Tax Withheld",
      group: "payments",
      desc: "Header line for federal income tax already withheld from paychecks and other income documents during 2026.",
      flow: "Broken down into 25a, 25b, and 25c → Totaled on Line 25d.",
      forms: "W-2, 1099, other forms",
      tip: "Withholding is prepaid tax — NOT a credit."
    },
    "25a": {
      title: "Line 25a — Withholding from Form(s) W-2",
      group: "payments",
      desc: "Total federal income tax withheld from Box 2 of all Forms W-2.",
      flow: "Adds into Line 25d.",
      forms: "Form(s) W-2, Box 2",
      tip: "Do NOT include Social Security (Box 4) or Medicare (Box 6) taxes here."
    },
    "25b": {
      title: "Line 25b — Withholding from Form(s) 1099",
      group: "payments",
      desc: "Federal tax withheld on Forms 1099 (e.g., 1099-R retirement, 1099-G unemployment, 1099-INT, 1099-DIV, SSA-1099).",
      flow: "Adds into Line 25d.",
      forms: "1099-R, 1099-G, 1099-INT",
      tip: "Remind taxpayers to attach 1099-R / W-2G if federal tax was withheld (paper returns)."
    },
    "25c": {
      title: "Line 25c — Withholding from Other Forms",
      group: "payments",
      desc: "Federal tax withheld on other forms such as Form W-2G (gambling), Schedule K-1, or Form 8959 (Additional Medicare Tax withholding).",
      flow: "Adds into Line 25d.",
      forms: "Form W-2G, Form 8959",
      tip: "Common source of withholding discrepancies when taxpayers forget Form 8959."
    },
    "25d": {
      title: "Line 25d — Total Federal Income Tax Withheld",
      group: "payments",
      desc: "Sum of all federal income tax withheld from W-2s, 1099s, and other forms.",
      flow: "Line 25d = 25a + 25b + 25c → Feeds into Line 33.",
      forms: "Form 1040 subtotal",
      tip: "Verify all attached income documents support this exact total."
    },
    "26": {
      title: "Line 26 — Estimated Tax Payments & Prior-Year Credit",
      group: "payments",
      desc: "Quarterly estimated tax payments made for 2026 plus any overpayment applied from the taxpayer's 2025 return (2025 Line 36).",
      flow: "Feeds into Line 33 (Total Payments).",
      forms: "Form 1040-ES, 2025 Line 36",
      tip: "Check IRS transcript account balance if a taxpayer is unsure of exact estimated payments made."
    },
    "26-ssn": {
      title: "Former Spouse SSN (Joint Estimated Payments)",
      group: "payments",
      desc: "If divorced during 2026 and estimated payments were made jointly under a former spouse's SSN, enter that SSN here so the IRS can locate the payment.",
      flow: "Helps IRS properly credit Line 26 payments.",
      forms: "Form 1040 Instructions",
      tip: "Very common reason payments appear 'missing' on a newly divorced taxpayer's account."
    },
    "27a": {
      title: "Line 27a — Earned Income Credit (EIC)",
      group: "refundable-credits",
      desc: "Refundable credit for low-to-moderate income working individuals and families, with or without qualifying children.",
      flow: "Adds into Line 32a.",
      forms: "Schedule EIC, Schedule 3-A",
      tip: "Refunds claiming EIC or ACTC are legally held by the IRS until mid-February under the PATH Act."
    },
    "27b": {
      title: "Line 27b — Clergy Filing Schedule SE",
      group: "refundable-credits",
      desc: "Checkbox for clergy members filing Schedule SE indicating special earned income rules for EIC.",
      flow: "Supports Line 27a (EIC).",
      forms: "Schedule SE",
      tip: "Only check if applicable per the Form 1040 Instructions."
    },
    "27c": {
      title: "Line 27c — Opt Out of EIC",
      group: "refundable-credits",
      desc: "Check if the taxpayer does not want to claim the Earned Income Credit (for example, to prevent delays or because they believe they are ineligible).",
      flow: "Signals IRS not to compute EIC automatically.",
      forms: "Form 1040",
      tip: "Prevents IRS from issuing EIC adjustment notices when intentionally omitted."
    },
    "28": {
      title: "Line 28 — Additional Child Tax Credit (ACTC)",
      group: "refundable-credits",
      desc: "Refundable portion of the Child Tax Credit for eligible taxpayers whose tax was too low to use the full credit on Line 19.",
      flow: "Adds into Line 32a.",
      forms: "Schedule 8812, Schedule 3-A",
      tip: "Like EIC, refunds with ACTC are subject to the PATH Act hold until mid-February."
    },
    "29": {
      title: "Line 29 — Refundable American Opportunity Credit (AOTC)",
      group: "refundable-credits",
      desc: "Up to 40% (max $1,000) of the American Opportunity Tax Credit for qualified higher education expenses is refundable.",
      flow: "Adds into Line 32a.",
      forms: "Form 8863 line 8, Schedule 3-A",
      tip: "Requires Form 1098-T from the educational institution in most cases."
    },
    "30": {
      title: "Line 30 — Refundable Adoption Credit",
      group: "refundable-credits",
      desc: "Refundable portion of the qualified adoption credit from Form 8839, line 13 (new 2026 Form 1040 line).",
      flow: "Adds into Line 32a.",
      forms: "Form 8839 line 13, Schedule 3-A",
      tip: "Confirm Form 8839 is attached whenever an amount is on Line 30."
    },
    "31": {
      title: "Line 31 — Other Payments & Refundable Credits",
      group: "refundable-credits",
      desc: "Brings over amounts from Schedule 3, Part II (e.g., net premium tax credit, extension payment made with Form 4868, excess SS tax withheld).",
      flow: "Schedule 3, line 15 → Line 31 → Adds into Line 32a.",
      forms: "Schedule 3 Part II, Form 4868",
      tip: "Extension payments (Form 4868) are reported via Schedule 3 → Line 31."
    },
    "32a": {
      title: "Line 32a — Total Refundable Credits (Before Sch. 3-A)",
      group: "refundable-credits",
      desc: "Sum of all refundable credits and other payments on Lines 27a, 28, 29, 30, and 31.",
      flow: "Line 32a = 27a + 28 + 29 + 30 + 31.",
      forms: "Form 1040 subtotal",
      tip: "Schedule 3-A is required if you entered an amount on 27a, 28, 29, or 30."
    },
    "32b": {
      title: "Line 32b — Amount from Schedule 3-A",
      group: "refundable-credits",
      desc: "Adjustment/offset amount carried from Schedule 3-A (2026 Form 1040).",
      flow: "Subtracted from Line 32a → Line 32c.",
      forms: "Schedule 3-A",
      tip: "See the callout box in the left margin next to Lines 29–32a."
    },
    "32c": {
      title: "Line 32c — Net Total Other Payments & Refundable Credits",
      group: "refundable-credits",
      desc: "Net refundable credits after subtracting Schedule 3-A.",
      flow: "Line 32c = Line 32a − Line 32b → Feeds into Line 33.",
      forms: "Form 1040 subtotal",
      tip: "Combines with withholding (25d) and estimated payments (26) on Line 33."
    },
    "33": {
      title: "Line 33 — Total Payments",
      group: "payments",
      desc: "Grand total of everything credited toward the taxpayer's 2026 tax bill (withholding + estimated payments + net refundable credits).",
      flow: "Line 33 = Line 25d + Line 26 + Line 32c.",
      forms: "Form 1040 Total Payments",
      tip: "Compare Line 33 against Line 24c (Total Tax) to determine Refund vs. Amount You Owe."
    },
    "34": {
      title: "Line 34 — Overpaid Amount",
      group: "refund",
      desc: "Amount by which Total Payments (Line 33) exceed Total Tax (Line 24c).",
      flow: "Line 34 = Line 33 − Line 24c (split between Line 35a and Line 36).",
      forms: "Form 1040 Refund",
      tip: "Note that Line 35a + Line 36 should equal Line 34."
    },
    "35a": {
      title: "Line 35a — Amount Refunded to You",
      group: "refund",
      desc: "Portion of the overpayment the taxpayer wants sent back (direct deposit or paper check). Check box if attaching Form 8888 to split refund into multiple accounts.",
      flow: "Part of Line 34 overpayment.",
      forms: "Form 8888 (if split refund)",
      tip: "Direct deposit is the fastest and safest way to receive a refund."
    },
    "35b-35c": {
      title: "Lines 35b & 35c — Routing Number & Account Type",
      group: "refund",
      desc: "9-digit bank routing number (ABA) and account type (Checking or Savings) for direct deposit.",
      flow: "Direct deposit destination for Line 35a.",
      forms: "U.S. Bank Account",
      tip: "Check routing/account digits carefully — wrong digits can cause rejected refunds or paper checks."
    },
    "35d": {
      title: "Line 35d — Account Number",
      group: "refund",
      desc: "Bank account number (up to 17 characters) for direct deposit. Do not include check numbers or hyphens.",
      flow: "Direct deposit destination for Line 35a.",
      forms: "Up to 17 characters",
      tip: "Only deposit into an account in the taxpayer's (or spouse's) name."
    },
    "36": {
      title: "Line 36 — Applied to 2027 Estimated Tax",
      group: "refund",
      desc: "Portion of the 2026 overpayment credited forward to pay 2027 estimated taxes. Once elected, this generally cannot be refunded early.",
      flow: "Flows into Line 26 of next year's (2027) Form 1040.",
      forms: "2027 Form 1040 Line 26",
      tip: "Always warn taxpayers that applying an overpayment to next year's estimated tax is generally irrevocable."
    },
    "37": {
      title: "Line 37 — Amount You Owe",
      group: "amount-owed",
      desc: "Balance due when Total Tax (Line 24c) exceeds Total Payments (Line 33). Payment deadline is generally April 15 even if an extension is filed.",
      flow: "Line 37 = Line 24c − Line 33.",
      forms: "irs.gov/ModernPayments",
      tip: "Filing on time avoids the Failure-to-File penalty even if the taxpayer can't pay in full right away."
    },
    "38": {
      title: "Line 38 — Estimated Tax Penalty",
      group: "amount-owed",
      desc: "Penalty for underpaying estimated taxes or withholding during the tax year.",
      flow: "Calculated on Form 2210 (IRS can also compute this).",
      forms: "Form 2210",
      tip: "Most taxpayers can let the IRS calculate this penalty and send a bill instead of completing Form 2210."
    }
  };

  const SECTION_INFO = {
    identity: {
      title: "Taxpayer Identity & Address",
      group: "payments",
      desc: "Legal names, SSNs (must match Social Security Administration records), current mailing address, U.S. main home check, and optional $3 Presidential Election Campaign fund check.",
      flow: "Used by IRS to match accounts, send notices/refunds, and authenticate callers.",
      forms: "SSN, ITIN",
      tip: "A name/SSN mismatch is one of the most common reasons returns reject electronically."
    },
    "filing-status": {
      title: "Filing Status",
      group: "deductions",
      desc: "Check only one box: Single, MFJ, MFS, HOH, or QSS. Your filing status sets your tax brackets, standard deduction amount, and eligibility for many credits.",
      flow: "Directly controls Line 12e Standard Deduction and Line 16 Tax Brackets.",
      forms: "Form 1040 Instructions",
      tip: "Filing status is determined by marital status on December 31 of the tax year."
    },
    "other-information": {
      title: "Other Information",
      group: "income",
      desc: "Covers nonresident/dual-status spouse election, the mandatory digital asset (crypto/NFT) Yes/No question, and U.S. citizen/work authorization status.",
      flow: "Required compliance questions for processing Form 1040.",
      forms: "Form 1040 Instructions",
      tip: "Don't leave the Digital Asset question blank — everyone must answer Yes or No."
    },
    dependents: {
      title: "Dependents",
      group: "nonrefundable-credits",
      desc: "Lists up to 4 dependents (check the left-margin box if more than 4), relationship, SSN, residency, student/disability status, and whether they qualify for CTC or ODC.",
      flow: "Drives eligibility for Line 19 (CTC/ODC), Line 27a (EIC), Line 28 (ACTC), and HOH filing status.",
      forms: "Schedule 8812, Schedule EIC",
      tip: "Every dependent must have a valid SSN (or ITIN/ATIN depending on credit)."
    },
    "third-party-designee": {
      title: "Third Party Designee",
      group: "payments",
      desc: "Allows a named person (with a 5-digit PIN) to discuss this specific return with the IRS for processing questions, missing info, or refund/payment status.",
      flow: "Limited authorization — expires one year from the return's original due date.",
      forms: "Form 1040 Page 2",
      tip: "A Third Party Designee is NOT a Power of Attorney (Form 2848) — their authority is limited."
    },
    "sign-here": {
      title: "Sign Here & IP PIN",
      group: "payments",
      desc: "Legally validates the return under penalties of perjury. On a joint return, BOTH spouses must sign. Includes optional 6-digit Identity Protection PIN boxes.",
      flow: "An unsigned return is legally NOT considered filed.",
      forms: "6-digit IRS IP PIN",
      tip: "A missing spouse signature on a joint paper return causes it to be sent back for correction."
    },
    "paid-preparer": {
      title: "Paid Preparer Use Only",
      group: "payments",
      desc: "Completed only by a paid tax preparer (includes signature, PTIN, firm name, address, phone, and EIN).",
      flow: "Identifies who prepared the return for compensation.",
      forms: "PTIN required",
      tip: "Leave blank if the taxpayer prepared the return themselves or used free VITA/TCE volunteers."
    }
  };

  // --------------------------------------------------------------------------
  // Inject Inline Source Capsules into Matching Form 1040 Rows
  // --------------------------------------------------------------------------
  function injectSourcePills() {
    document.querySelectorAll(".line-row[data-line]").forEach((row) => {
      const lineKey = row.dataset.line;
      const pills = LINE_PILLS[lineKey];
      if (!pills || !pills.length) return;
      if (row.querySelector(".line-pills")) return;

      const desc = row.querySelector(".line-desc");
      if (!desc) return;

      const wrap = document.createElement("span");
      wrap.className = "line-pills";
      pills.forEach((p) => {
        const el = document.createElement("span");
        el.className = "src-pill";
        el.dataset.kind = p.kind;
        el.textContent = p.text;
        if (p.sched) {
          el.dataset.sched = p.sched;
          el.title = `Click to highlight all ${SCHEDULES[p.sched].label} lines`;
          el.addEventListener("click", (ev) => {
            ev.stopPropagation();
            toggleScheduleFilter(p.sched);
          });
        }
        wrap.appendChild(el);
      });

      // Place cleanly before the last dot leader (handles nested split rows safely)
      const dots = desc.querySelectorAll(".dot-leader");
      const dot = dots.length ? dots[dots.length - 1] : null;
      if (dot && dot.parentNode) {
        dot.parentNode.insertBefore(wrap, dot);
      } else {
        desc.appendChild(wrap);
      }
    });
  }

  injectSourcePills();

  // --------------------------------------------------------------------------
  // Phase 3: Black-Printed Adjustment Reason Codes (RC), IRN, CRN & TC
  // Source: IRS 21.6.7-1 (Updated 9/18/2026) reference sheets
  // Clicking any numeric badge copies ONLY the number to the clipboard.
  // --------------------------------------------------------------------------
  const FILING_STATUS_RC = {
    fs_single: "001",
    fs_mfj: "002",
    fs_mfs: "003",
    fs_hoh: "004",
    fs_qss: "005"
  };

  const LINE_RC_CODES = {
    "1z": [{ label: "1a-1h Wages", code: "007", type: "RC" }],
    "2a-2b": [{ label: "RC", code: "008", type: "RC" }],
    "3a-3b": [{ label: "RC", code: "008", type: "RC" }],
    "4a-4b": [{ label: "IRA", code: "016", type: "RC" }],
    "5a-5b": [{ label: "Pens", code: "016", type: "RC" }],
    "6a-6b": [{ label: "SSA", code: "029", type: "RC" }],
    "7a": [{ label: "Sch D", code: "013", type: "RC" }],
    "8": [{ label: "Sch 1", code: "021", type: "RC" }],
    "10": [{ label: "Adj", code: "030", type: "RC" }],
    "11a": [
      { label: "IRN", code: "888", type: "IRN" },
      { label: "AGI", code: "032", type: "RC" }
    ],
    "12e": [
      { label: "Std", code: "092", type: "RC" },
      { label: "Sch A", code: "076", type: "RC" }
    ],
    "13a": [{ label: "See Sch 1-A", code: "", type: "NOTE" }],
    "13b": [{ label: "QBID", code: "156", type: "RC" }],
    "15": [
      { label: "IRN", code: "886", type: "IRN" },
      { label: "TXI", code: "075", type: "RC" }
    ],
    "16": [{ label: "Sch D/QGCGTW", code: "043", type: "RC" }],
    "19": [
      { label: "IRN", code: "820", type: "IRN" },
      { label: "CTC", code: "036", type: "RC" },
      { label: "ODC", code: "173", type: "RC" }
    ],
    "23": [{ label: "See MFT29 Guide", code: "", type: "NOTE" }],
    "24a": [{ label: "Total Tax", code: "049", type: "RC" }],
    "25d": [{ label: "W/H", code: "051", type: "RC" }],
    "27a": [
      { label: "CRN+", code: "764", type: "CRN" },
      { label: "CRN-", code: "765", type: "CRN" },
      { label: "EIC", code: "053", type: "RC" }
    ],
    "28": [
      { label: "CRN", code: "336", type: "CRN" },
      { label: "RC", code: "061", type: "RC" }
    ],
    "29": [
      { label: "CRN", code: "260", type: "CRN" },
      { label: "RC", code: "106", type: "RC" }
    ],
    "38": [{ label: "TC", code: "170", type: "TC" }]
  };

  let toastTimer = null;
  function showCopyToast(num, type) {
    let toast = document.getElementById("copy-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "copy-toast";
      toast.className = "copy-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = `Copied ${type} number: ${num}`;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1650);
  }

  function copyNumberOnly(num, type, btn) {
    if (!num) return;
    const onCopied = () => {
      if (btn) {
        btn.classList.add("rc-copied");
        setTimeout(() => btn.classList.remove("rc-copied"), 900);
      }
      showCopyToast(num, type || "RC");
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(num).then(onCopied).catch(() => fallbackCopy(num, onCopied));
    } else {
      fallbackCopy(num, onCopied);
    }
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    document.body.removeChild(ta);
    if (cb) cb();
  }

  function makeRcButton(item) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "rc-btn";
    btn.dataset.rcType = item.type || "RC";
    if (item.code) {
      btn.title = `Click to copy ${item.type} number only: ${item.code}`;
      btn.innerHTML = `<span class="rc-lbl">${item.label}</span><span>${item.code}</span>`;
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        copyNumberOnly(item.code, item.type, btn);
      });
    } else {
      btn.innerHTML = `<span class="rc-lbl">${item.label}</span>`;
      btn.disabled = true;
    }
    return btn;
  }

  function injectRcCodes() {
    // Filing Status RC chips (001–005)
    Object.entries(FILING_STATUS_RC).forEach(([fieldName, code]) => {
      const input = document.querySelector(`input[data-field="${fieldName}"]`);
      if (!input) return;
      const lbl = input.closest("label");
      if (!lbl || lbl.querySelector(".rc-strip")) return;
      const strip = document.createElement("span");
      strip.className = "rc-strip fs-rc";
      strip.appendChild(makeRcButton({ label: "RC", code, type: "RC" }));
      lbl.appendChild(strip);
    });

    // Line-level RC / IRN / CRN / TC chips
    document.querySelectorAll(".line-row[data-line]").forEach((row) => {
      const items = LINE_RC_CODES[row.dataset.line];
      if (!items || !items.length) return;
      if (row.querySelector(".rc-strip")) return;
      const desc = row.querySelector(".line-desc");
      if (!desc) return;

      const strip = document.createElement("span");
      strip.className = "rc-strip";
      items.forEach((item) => strip.appendChild(makeRcButton(item)));

      // Place cleanly just before the right-side line tag column (after dot-leader)
      const dots = desc.querySelectorAll(".dot-leader");
      const dot = dots.length ? dots[dots.length - 1] : null;
      if (dot && dot.parentNode) {
        dot.parentNode.insertBefore(strip, dot.nextSibling);
      } else {
        desc.appendChild(strip);
      }
    });
  }

  injectRcCodes();

  const toggleRcBtn = document.getElementById("toggle-rc");
  if (toggleRcBtn) {
    toggleRcBtn.addEventListener("click", () => {
      const isOn = document.body.classList.toggle("rc-on");
      toggleRcBtn.setAttribute("aria-pressed", String(isOn));
      toggleRcBtn.textContent = isOn ? "RC / IRM: On" : "RC / IRM: Off";
    });
  }

  // --------------------------------------------------------------------------
  // Phase 1 Existing Controls
  // --------------------------------------------------------------------------
  const toggleShadingBtn = document.getElementById("toggle-shading");
  if (toggleShadingBtn) {
    toggleShadingBtn.addEventListener("click", () => {
      const noTint = document.body.classList.toggle("no-field-tint");
      toggleShadingBtn.setAttribute("aria-pressed", String(!noTint));
      toggleShadingBtn.textContent = noTint ? "Field Tint: Off" : "Field Tint: On";
    });
  }

  const clearBtn = document.getElementById("clear-form");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      document.querySelectorAll("input").forEach((el) => {
        if (el.type === "checkbox" || el.type === "radio") {
          el.checked = false;
        } else {
          el.value = "";
        }
      });
    });
  }

  const printBtn = document.getElementById("print-form");
  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  // Filing Status mutually exclusive
  const filingStatusBoxes = document.querySelectorAll('input[name="filing_status"]');
  filingStatusBoxes.forEach((box) => {
    box.addEventListener("change", () => {
      if (box.checked) {
        filingStatusBoxes.forEach((other) => {
          if (other !== box) other.checked = false;
        });
      }
    });
  });

  // Auto-advance inside digit boxes & SSN boxes
  document.querySelectorAll(".digit-boxes, .ssn-box, .dep-ssn").forEach((group) => {
    const inputs = Array.from(group.querySelectorAll("input"));
    inputs.forEach((input, idx) => {
      input.addEventListener("input", () => {
        if (input.value.length >= input.maxLength && idx < inputs.length - 1) {
          inputs[idx + 1].focus();
        }
      });
      input.addEventListener("keydown", (e) => {
        if (e.key === "Backspace" && input.value === "" && idx > 0) {
          inputs[idx - 1].focus();
        }
      });
    });
  });

  // --------------------------------------------------------------------------
  // Phase 2 Controls: Floating Drawer + Color Guide + Schedule Quick-Filter
  // --------------------------------------------------------------------------
  const fabBtn = document.getElementById("fab-menu-btn");
  const drawer = document.getElementById("guide-drawer");
  const drawerCloseBtn = document.getElementById("drawer-close-btn");
  const filterBannerText = document.getElementById("active-filter-text");
  const filterBannerClear = document.getElementById("active-filter-clear");

  const toggleColorBtn = document.getElementById("toggle-color-guide");
  const togglePillsBtn = document.getElementById("toggle-pills");
  const toggleTipsBtn = document.getElementById("toggle-tooltips");
  const guideSummary = document.getElementById("guide-summary");
  const chips = Array.from(document.querySelectorAll(".guide-chip"));
  const schedPills = Array.from(document.querySelectorAll(".sched-bar-pill"));

  let activeGroup = null;
  let activeSched = null;

  function setDrawerOpen(open) {
    if (!drawer || !fabBtn) return;
    drawer.classList.toggle("is-open", open);
    fabBtn.setAttribute("aria-expanded", String(open));
    drawer.setAttribute("aria-hidden", String(!open));
  }

  if (fabBtn) {
    fabBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = drawer && drawer.classList.contains("is-open");
      setDrawerOpen(!isOpen);
    });
  }

  if (drawerCloseBtn) {
    drawerCloseBtn.addEventListener("click", () => setDrawerOpen(false));
  }

  if (drawer) {
    drawer.addEventListener("click", (e) => e.stopPropagation());
    drawer.querySelectorAll("a.drawer-btn").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });
  }

  document.addEventListener("click", () => {
    if (drawer && drawer.classList.contains("is-open")) {
      setDrawerOpen(false);
    }
  });

  function updateBanner(text) {
    if (filterBannerText) filterBannerText.textContent = text || "";
  }

  function resetSummary() {
    if (guideSummary) {
      guideSummary.textContent =
        "Click any Section or Schedule capsule to highlight where it lands on Form 1040. Hover any line for details.";
    }
    updateBanner("");
  }

  function clearScheduleFilter() {
    activeSched = null;
    document.body.classList.remove("has-sched-filter");
    document.querySelectorAll(".line-row.is-sched-match").forEach((r) => {
      r.classList.remove("is-sched-match");
    });
    schedPills.forEach((btn) => {
      btn.classList.remove("active");
      btn.setAttribute("aria-pressed", "false");
    });
  }

  function applyGroupFilter(groupKey) {
    clearScheduleFilter();
    activeGroup = groupKey;
    document.body.classList.toggle("has-group-filter", Boolean(groupKey));
    document.querySelectorAll(".line-row[data-group]").forEach((row) => {
      row.classList.toggle("is-group-match", row.dataset.group === groupKey);
    });
    chips.forEach((chip) => {
      const isMatch = chip.dataset.group === groupKey;
      chip.classList.toggle("active", isMatch);
      chip.setAttribute("aria-pressed", String(isMatch));
    });
    if (guideSummary) {
      if (groupKey && GROUPS[groupKey]) {
        guideSummary.innerHTML =
          `<strong>${GROUPS[groupKey].label}:</strong> ${GROUPS[groupKey].summary}`;
        updateBanner(`Highlighting section: ${GROUPS[groupKey].label}`);
      } else {
        resetSummary();
      }
    }
  }

  function toggleScheduleFilter(schedKey) {
    if (activeSched === schedKey) {
      clearScheduleFilter();
      resetSummary();
      return;
    }
    const sched = SCHEDULES[schedKey];
    if (!sched) return;

    activeGroup = null;
    document.body.classList.remove("has-group-filter");
    chips.forEach((chip) => {
      chip.classList.remove("active");
      chip.setAttribute("aria-pressed", "false");
    });

    activeSched = schedKey;
    document.body.classList.add("has-sched-filter");

    let firstMatch = null;
    document.querySelectorAll(".line-row[data-line]").forEach((row) => {
      const match = sched.lines.includes(row.dataset.line);
      row.classList.toggle("is-sched-match", match);
      if (match && !firstMatch) firstMatch = row;
    });

    schedPills.forEach((btn) => {
      const isMatch = btn.dataset.sched === schedKey;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });

    if (guideSummary) {
      guideSummary.innerHTML =
        `<strong>${sched.label}:</strong> ${sched.summary}<br /><span class="gs-path">${sched.path}</span>`;
    }
    updateBanner(`${sched.label}: ${sched.path}`);

    if (firstMatch) {
      firstMatch.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  if (filterBannerClear) {
    filterBannerClear.addEventListener("click", (e) => {
      e.stopPropagation();
      applyGroupFilter(null);
    });
  }

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const key = chip.dataset.group;
      if (key === "all" || activeGroup === key) {
        applyGroupFilter(null);
      } else {
        applyGroupFilter(key);
        const firstMatch = document.querySelector(`.line-row[data-group="${key}"]`);
        if (firstMatch) {
          firstMatch.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    });
  });

  schedPills.forEach((btn) => {
    btn.addEventListener("click", () => toggleScheduleFilter(btn.dataset.sched));
  });

  if (toggleColorBtn) {
    toggleColorBtn.addEventListener("click", () => {
      const isOn = document.body.classList.toggle("color-guide-on");
      toggleColorBtn.setAttribute("aria-pressed", String(isOn));
      toggleColorBtn.textContent = isOn ? "Color Guide: On" : "Color Guide: Off";
      if (!isOn) {
        applyGroupFilter(null);
        clearScheduleFilter();
      }
    });
  }

  if (togglePillsBtn) {
    togglePillsBtn.addEventListener("click", () => {
      const isOn = document.body.classList.toggle("pills-on");
      togglePillsBtn.setAttribute("aria-pressed", String(isOn));
      togglePillsBtn.textContent = isOn ? "Source Pills: On" : "Source Pills: Off";
    });
  }

  if (toggleTipsBtn) {
    toggleTipsBtn.addEventListener("click", () => {
      const isOn = document.body.classList.toggle("tooltips-on");
      toggleTipsBtn.setAttribute("aria-pressed", String(isOn));
      toggleTipsBtn.textContent = isOn ? "Tooltips: On" : "Tooltips: Off";
      if (!isOn) hideTooltip();
    });
  }

  // --------------------------------------------------------------------------
  // Interactive Hover / Focus Tooltip Engine
  // --------------------------------------------------------------------------
  const tooltip = document.getElementById("tax-tooltip");
  const ttLine = document.getElementById("tt-line");
  const ttBadge = document.getElementById("tt-badge");
  const ttDesc = document.getElementById("tt-desc");
  const ttPills = document.getElementById("tt-pills");
  const ttFlow = document.getElementById("tt-flow");
  const ttForms = document.getElementById("tt-forms");
  const ttTip = document.getElementById("tt-tip");

  function renderTooltip(info, clientX, clientY) {
    if (!tooltip || !info) return;
    const grp = GROUPS[info.group] || { label: "Form 1040", color: "#334155" };
    ttLine.textContent = info.title;
    ttBadge.textContent = grp.label;
    ttBadge.style.background = grp.color;
    tooltip.style.borderTopColor = grp.color;
    ttDesc.textContent = info.desc;

    if (ttPills) {
      const tags = (info.forms || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      ttPills.innerHTML = tags
        .map((t) => `<span class="tt-pill">${t}</span>`)
        .join("");
    }

    ttFlow.innerHTML = `<strong>How it connects:</strong> ${info.flow}`;
    ttForms.innerHTML = `<strong>Related form(s):</strong> ${info.forms}`;
    ttTip.innerHTML = `<strong>CSR Tip:</strong> ${info.tip}`;

    tooltip.classList.add("visible");
    positionTooltip(clientX, clientY);
  }

  function positionTooltip(clientX, clientY) {
    if (!tooltip) return;
    const pad = 14;
    const tw = tooltip.offsetWidth || 330;
    const th = tooltip.offsetHeight || 175;
    let left = clientX + 16;
    let top = clientY + 14;

    if (left + tw + pad > window.innerWidth) {
      left = clientX - tw - 16;
    }
    if (left < pad) left = pad;

    if (top + th + pad > window.innerHeight) {
      top = Math.max(pad, clientY - th - 14);
    }

    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  }

  function hideTooltip() {
    if (tooltip) tooltip.classList.remove("visible");
  }

  function getInfoForTarget(target) {
    if (!target || !target.closest) return null;
    const lineEl = target.closest(".line-row[data-line]");
    if (lineEl) {
      const key = lineEl.dataset.line;
      if (LINE_INFO[key]) return LINE_INFO[key];
    }
    const secEl = target.closest("[data-section]");
    if (secEl) {
      const skey = secEl.dataset.section;
      if (SECTION_INFO[skey]) return SECTION_INFO[skey];
    }
    return null;
  }

  document.addEventListener("mouseover", (e) => {
    if (!document.body.classList.contains("tooltips-on")) return;
    const info = getInfoForTarget(e.target);
    if (info) {
      renderTooltip(info, e.clientX, e.clientY);
    } else {
      hideTooltip();
    }
  });

  document.addEventListener("mousemove", (e) => {
    if (!document.body.classList.contains("tooltips-on")) return;
    if (!tooltip || !tooltip.classList.contains("visible")) return;
    positionTooltip(e.clientX, e.clientY);
  });

  document.addEventListener("mouseleave", hideTooltip);

  document.addEventListener("focusin", (e) => {
    if (!document.body.classList.contains("tooltips-on")) return;
    const info = getInfoForTarget(e.target);
    if (info) {
      const rect = e.target.getBoundingClientRect();
      renderTooltip(info, rect.left, rect.bottom);
    }
  });

  document.addEventListener("focusout", hideTooltip);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      hideTooltip();
      if (drawer && drawer.classList.contains("is-open")) {
        setDrawerOpen(false);
        return;
      }
      if (activeGroup) applyGroupFilter(null);
      if (activeSched) {
        clearScheduleFilter();
        resetSummary();
      }
    }
  });
})();
