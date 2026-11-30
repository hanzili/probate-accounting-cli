/**
 * probate-accounting-cli — Zero-dependency Node.js library for:
 * 1. Double-Entry Fiduciary Estate Accounting (Schedules A–F validator asserting $0.00 variance)
 * 2. Statutory Probate Executor & Attorney Fee Calculator for 16 major statutory US jurisdictions
 */

export function round2(n) {
  return Math.round((Number.isFinite(n) ? n : 0) * 100) / 100;
}

export function formatCurrency(n) {
  const val = round2(n);
  const abs = Math.abs(val).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return val < 0 ? `-$${abs}` : `$${abs}`;
}

export function formatPct(n, decimals = 2) {
  if (!Number.isFinite(n)) return '0.00%';
  return `${n.toFixed(decimals)}%`;
}

/**
 * Major statutory & percentage-cap US probate fee jurisdictions.
 */
export const STATUTORY_PROBATE_STATES = {
  CA: {
    code: 'CA',
    name: 'California',
    feeType: 'statutory',
    statuteCitation: 'Cal. Prob. Code § 10800 & § 10810',
    brackets: [
      { upTo: 100000, rate: 0.04, label: 'First $100,000 (4%)' },
      { upTo: 200000, rate: 0.03, label: 'Next $100,000 (3%)' },
      { upTo: 1000000, rate: 0.02, label: 'Next $800,000 (2%)' },
      { upTo: 10000000, rate: 0.01, label: 'Next $9,000,000 (1%)' },
      { upTo: 25000000, rate: 0.005, label: 'Next $15,000,000 (0.5%)' },
      { upTo: null, rate: 0.0025, label: 'Over $25,000,000 (Court reasonable, ~0.25% est.)' },
    ],
    attorneyFeeMatchesStatutory: true,
    attorneyFeeNote:
      'Cal. Prob. Code § 10810 grants the probate attorney a separate statutory fee identical to the executor § 10800 schedule.',
    feeBaseNote:
      'Gross probate estate accounted for (Inventory + Receipts + Gains − Losses), without deducting mortgages or liens.',
    smallEstateLimit: 208850,
    accountingForm: 'Cal. Prob. Code § 1061 / Form GC-400',
  },
  FL: {
    code: 'FL',
    name: 'Florida',
    feeType: 'statutory',
    statuteCitation: 'Fla. Stat. § 733.617 & § 733.6171',
    brackets: [
      { upTo: 1000000, rate: 0.03, label: 'First $1,000,000 (3%)' },
      { upTo: 5000000, rate: 0.025, label: 'Next $4,000,000 (2.5%)' },
      { upTo: 10000000, rate: 0.02, label: 'Next $5,000,000 (2%)' },
      { upTo: null, rate: 0.015, label: 'Balance over $10,000,000 (1.5%)' },
    ],
    attorneyFeeMatchesStatutory: true,
    attorneyFeeNote:
      'Fla. Stat. § 733.6171 provides a presumptively reasonable attorney fee schedule ($1,500 up to $40k, $2,250 to $70k, $3,000 to $100k, then 3%/2.5%/2%/1.5% matching PR brackets).',
    feeBaseNote:
      'Compensable value of probate estate (inventory + income earned), excluding protected Florida homestead.',
    smallEstateLimit: 75000,
    accountingForm: 'Fla. Prob. R. 5.346 Fiduciary Accounting',
  },
  NY: {
    code: 'NY',
    name: 'New York',
    feeType: 'statutory',
    statuteCitation: 'NY SCPA § 2307',
    brackets: [
      { upTo: 100000, rate: 0.05, label: 'First $100,000 (5%)' },
      { upTo: 300000, rate: 0.04, label: 'Next $200,000 (4%)' },
      { upTo: 1000000, rate: 0.03, label: 'Next $700,000 (3%)' },
      { upTo: 5000000, rate: 0.025, label: 'Next $4,000,000 (2.5%)' },
      { upTo: null, rate: 0.02, label: 'Balance over $5,000,000 (2%)' },
    ],
    attorneyFeeMatchesStatutory: false,
    attorneyFeeNote:
      "Reasonable attorney fee reviewed by Surrogate's Court (Potts/Freeman factors; hourly or agreed, not an automatic percentage).",
    feeBaseNote:
      'Statutory receiving and paying commission on probate personal property and income (excludes specific bequests and unsold real estate).',
    smallEstateLimit: 50000,
    accountingForm: 'NY Surrogate Court Form JA-4 Accounting',
  },
  TX: {
    code: 'TX',
    name: 'Texas',
    feeType: 'percentage_cap',
    statuteCitation: 'Tex. Est. Code § 352.002',
    brackets: [
      {
        upTo: null,
        rate: 0.05,
        label: 'Up to 5% on cash receipts & disbursements (capped at 5% gross FMV)',
      },
    ],
    attorneyFeeMatchesStatutory: false,
    attorneyFeeNote:
      'Reasonable attorney fees (Texas Independent Administration typically keeps legal fees hourly or flat).',
    feeBaseNote:
      'Standard 5% on cash received and paid out (excluding initial cash on hand & life insurance), capped at 5% of gross fair market value.',
    smallEstateLimit: 75000,
    accountingForm: 'Tex. Est. Code Ch. 359 Annual / Final Account',
  },
  NJ: {
    code: 'NJ',
    name: 'New Jersey',
    feeType: 'statutory',
    statuteCitation: 'N.J. Stat. Ann. § 3B:18-14',
    brackets: [
      { upTo: 200000, rate: 0.05, label: 'First $200,000 (5%)' },
      { upTo: 1000000, rate: 0.035, label: 'Next $800,000 (3.5%)' },
      { upTo: null, rate: 0.02, label: 'Balance over $1,000,000 (2%)' },
    ],
    attorneyFeeMatchesStatutory: false,
    attorneyFeeNote: 'Reasonable attorney compensation approved or agreed from the estate.',
    feeBaseNote: 'Corpus commission on gross probate estate plus 6% on estate income (§ 3B:18-13).',
    smallEstateLimit: 50000,
    accountingForm: 'NJ R. 4:87-3 Formal / Informal Accounting',
  },
  OH: {
    code: 'OH',
    name: 'Ohio',
    feeType: 'statutory',
    statuteCitation: 'Ohio Rev. Code § 2113.35',
    brackets: [
      { upTo: 100000, rate: 0.04, label: 'First $100,000 (4%)' },
      { upTo: 400000, rate: 0.03, label: 'Next $300,000 (3%)' },
      { upTo: null, rate: 0.02, label: 'Balance over $400,000 (2%)' },
    ],
    attorneyFeeMatchesStatutory: false,
    attorneyFeeNote: 'Reasonable fee under Ohio Sup.R. 71 (county court guidelines often apply).',
    feeBaseNote: '4%/3%/2% on personal property & real estate sold (plus 1% on unsold realty).',
    smallEstateLimit: 35000,
    accountingForm: 'Ohio Probate Form 13.0 Fiduciary Account',
  },
  MO: {
    code: 'MO',
    name: 'Missouri',
    feeType: 'statutory',
    statuteCitation: 'Mo. Rev. Stat. § 473.153',
    brackets: [
      { upTo: 5000, rate: 0.05, label: 'First $5,000 (5%)' },
      { upTo: 25000, rate: 0.04, label: 'Next $20,000 (4%)' },
      { upTo: 100000, rate: 0.03, label: 'Next $75,000 (3%)' },
      { upTo: 400000, rate: 0.0275, label: 'Next $300,000 (2.75%)' },
      { upTo: 1000000, rate: 0.025, label: 'Next $600,000 (2.5%)' },
      { upTo: null, rate: 0.02, label: 'Balance over $1,000,000 (2%)' },
    ],
    attorneyFeeMatchesStatutory: true,
    attorneyFeeNote:
      'Mo. Rev. Stat. § 473.153(3) sets a separate minimum statutory attorney fee on the identical scale.',
    feeBaseNote: 'Personal property administered and real property sold under court order.',
    smallEstateLimit: 40000,
    accountingForm: 'Mo. Rev. Stat. § 473.543 Final Settlement',
  },
  IA: {
    code: 'IA',
    name: 'Iowa',
    feeType: 'statutory',
    statuteCitation: 'Iowa Code § 633.197 & § 633.198',
    brackets: [
      { upTo: 1000, rate: 0.06, label: 'First $1,000 (6%)' },
      { upTo: 5000, rate: 0.04, label: 'Next $4,000 (4%)' },
      { upTo: null, rate: 0.02, label: 'Balance over $5,000 (2%)' },
    ],
    attorneyFeeMatchesStatutory: true,
    attorneyFeeNote: 'Iowa Code § 633.198 caps ordinary attorney fees at the same 6%/4%/2% schedule.',
    feeBaseNote: 'Gross assets listed in the probate inventory for Iowa probate purposes.',
    smallEstateLimit: 50000,
    accountingForm: 'Iowa Code § 633.477 Final Report & Accounting',
  },
  WY: {
    code: 'WY',
    name: 'Wyoming',
    feeType: 'statutory',
    statuteCitation: 'Wyo. Stat. Ann. § 2-7-803 & § 2-7-804',
    brackets: [
      { upTo: 1000, rate: 0.1, label: 'First $1,000 (10%)' },
      { upTo: 5000, rate: 0.05, label: 'Next $4,000 (5%)' },
      { upTo: 20000, rate: 0.03, label: 'Next $15,000 (3%)' },
      { upTo: null, rate: 0.02, label: 'Balance over $20,000 (2%)' },
    ],
    attorneyFeeMatchesStatutory: true,
    attorneyFeeNote: 'Wyo. Stat. § 2-7-804 grants a matching statutory probate attorney fee.',
    feeBaseNote: 'Whole probate estate accounted for.',
    smallEstateLimit: 400000,
    accountingForm: 'Wyo. Stat. § 2-7-806 Final Report & Accounting',
  },
  MD: {
    code: 'MD',
    name: 'Maryland',
    feeType: 'statutory',
    statuteCitation: 'Md. Code, Est. & Trusts § 7-601',
    brackets: [
      { upTo: 20000, rate: 0.09, label: 'First $20,000 (9% max)' },
      { upTo: null, rate: 0.036, label: 'Balance over $20,000 (3.6% max)' },
    ],
    attorneyFeeMatchesStatutory: false,
    attorneyFeeNote:
      'Combined PR + attorney fees share the § 7-601 ceiling unless court approves extraordinary fees under § 7-602.',
    feeBaseNote: 'Gross probate estate value administered.',
    smallEstateLimit: 50000,
    accountingForm: 'Md. Register of Wills Administration Account',
  },
  NV: {
    code: 'NV',
    name: 'Nevada',
    feeType: 'statutory',
    statuteCitation: 'Nev. Rev. Stat. § 150.020',
    brackets: [
      { upTo: 15000, rate: 0.04, label: 'First $15,000 (4%)' },
      { upTo: 100000, rate: 0.03, label: 'Next $85,000 (3%)' },
      { upTo: null, rate: 0.02, label: 'Balance over $100,000 (2%)' },
    ],
    attorneyFeeMatchesStatutory: false,
    attorneyFeeNote:
      'Under NRS § 150.060, attorneys may bill hourly or elect a separate statutory percentage scale.',
    feeBaseNote: 'Whole estate accounted for.',
    smallEstateLimit: 25000,
    accountingForm: 'NRS Ch. 150 First & Final Account',
  },
  AR: {
    code: 'AR',
    name: 'Arkansas',
    feeType: 'statutory',
    statuteCitation: 'Ark. Code Ann. § 28-48-108',
    brackets: [
      { upTo: 1000, rate: 0.1, label: 'First $1,000 (10%)' },
      { upTo: 5000, rate: 0.05, label: 'Next $4,000 (5%)' },
      { upTo: null, rate: 0.03, label: 'Balance over $5,000 (3%)' },
    ],
    attorneyFeeMatchesStatutory: true,
    attorneyFeeNote:
      'Ark. Code § 28-48-108(d) establishes a statutory attorney schedule (5%/4%/3%/2.75%/2.5%/2%).',
    feeBaseNote: 'Personal property passing through the personal representative.',
    smallEstateLimit: 100000,
    accountingForm: 'Ark. Code § 28-52-103 Account Current / Final Accounting',
  },
  LA: {
    code: 'LA',
    name: 'Louisiana',
    feeType: 'statutory',
    statuteCitation: 'La. Code Civ. Proc. Art. 3351',
    brackets: [{ upTo: null, rate: 0.025, label: 'Flat 2.5% of gross succession inventory' }],
    attorneyFeeMatchesStatutory: false,
    attorneyFeeNote: 'Reasonable attorney fee agreed by succession representative.',
    feeBaseNote: 'Gross value of succession inventory.',
    smallEstateLimit: 125000,
    accountingForm: 'La. C.C.P. Art. 3331 Final Tableau & Account',
  },
  KY: {
    code: 'KY',
    name: 'Kentucky',
    feeType: 'percentage_cap',
    statuteCitation: 'Ky. Rev. Stat. § 395.150',
    brackets: [{ upTo: null, rate: 0.05, label: 'Up to 5% of personal estate + income collected' }],
    attorneyFeeMatchesStatutory: false,
    attorneyFeeNote: 'Reasonable attorney compensation approved by District Court.',
    feeBaseNote: 'Personal estate administered plus income collected.',
    smallEstateLimit: 30000,
    accountingForm: 'KY AOC-846 Final Settlement',
  },
  AL: {
    code: 'AL',
    name: 'Alabama',
    feeType: 'percentage_cap',
    statuteCitation: 'Ala. Code § 43-2-848',
    brackets: [
      { upTo: null, rate: 0.05, label: 'Up to 2.5% receipts + 2.5% disbursements (5% cap)' },
    ],
    attorneyFeeMatchesStatutory: false,
    attorneyFeeNote: 'Reasonable compensation approved by Probate Court.',
    feeBaseNote: 'Personal property receipts and disbursements.',
    smallEstateLimit: 36030,
    accountingForm: 'Ala. Code § 43-2-502 Final Settlement Accounting',
  },
  DE: {
    code: 'DE',
    name: 'Delaware',
    feeType: 'statutory',
    statuteCitation: 'Del. Ch. Ct. R. 192 & 12 Del. C. § 2305',
    brackets: [
      { upTo: 5000, rate: 0.1, label: 'First $5,000 (10% guideline)' },
      { upTo: 20000, rate: 0.05, label: 'Next $15,000 (5% guideline)' },
      { upTo: 100000, rate: 0.04, label: 'Next $80,000 (4% guideline)' },
      { upTo: 500000, rate: 0.03, label: 'Next $400,000 (3% guideline)' },
      { upTo: 1000000, rate: 0.025, label: 'Next $500,000 (2.5% guideline)' },
      { upTo: null, rate: 0.02, label: 'Balance over $1,000,000 (2% guideline)' },
    ],
    attorneyFeeMatchesStatutory: false,
    attorneyFeeNote: 'Reasonable fee approved by the Register of Wills / Court of Chancery.',
    feeBaseNote: 'Sliding-scale Register of Wills reasonableness benchmark.',
    smallEstateLimit: 30000,
    accountingForm: 'DE Register of Wills Inventory & Account',
  },
};

export function listSupportedStates() {
  return Object.values(STATUTORY_PROBATE_STATES).map((s) => ({
    code: s.code,
    name: s.name,
    feeType: s.feeType,
    statuteCitation: s.statuteCitation,
    attorneyFeeMatchesStatutory: s.attorneyFeeMatchesStatutory,
    smallEstateLimit: s.smallEstateLimit,
  }));
}

export function calcScheduleCGainLoss(item) {
  const saleProceeds = Number(item.saleProceeds) || 0;
  const expensesOfSale = Number(item.expensesOfSale) || 0;
  const carryValue = Number(item.carryValue) || 0;
  const netProceeds = round2(saleProceeds - expensesOfSale);
  const diff = round2(netProceeds - carryValue);
  return {
    netProceeds,
    gain: diff > 0 ? diff : 0,
    loss: diff < 0 ? Math.abs(diff) : 0,
  };
}

/**
 * Validate a double-entry Fiduciary Estate Accounting across Schedules A–F.
 * Fundamental Court Reconciliation Identity:
 *   Total Charges = Beginning Probate Inventory (A) + Receipts (B) + Gains on Sales (C)
 *   Total Credits = Losses on Sales (C) + Paid Disbursements (D) + Distributions (E) + Ending Assets on Hand Carry Value (F)
 *   Variance = Total Charges - Total Credits  (MUST equal $0.00 to balance)
 */
export function validateFiduciaryAccounting(estate) {
  if (!estate || typeof estate !== 'object') {
    throw new Error('validateFiduciaryAccounting requires an estate accounting object.');
  }

  const scheduleA = Array.isArray(estate.scheduleA) ? estate.scheduleA : [];
  const scheduleB = Array.isArray(estate.scheduleB) ? estate.scheduleB : [];
  const scheduleC = Array.isArray(estate.scheduleC) ? estate.scheduleC : [];
  const scheduleD = Array.isArray(estate.scheduleD) ? estate.scheduleD : [];
  const scheduleE = Array.isArray(estate.scheduleE) ? estate.scheduleE : [];
  const scheduleF = Array.isArray(estate.scheduleF) ? estate.scheduleF : [];

  const errors = [];
  const warnings = [];

  let probateInventoryTotal = 0;
  let nonProbateTotal = 0;
  let totalEncumbrances = 0;

  for (const [idx, item] of scheduleA.entries()) {
    const val = round2(Number(item.appraisedValue) || 0);
    const enc = round2(Number(item.mortgageOrLien) || 0);
    if (val < 0) errors.push(`Schedule A item #${idx + 1} has negative appraisedValue (${val}).`);
    const ownershipType = item.ownershipType || 'Probate';
    if (ownershipType === 'Probate') {
      probateInventoryTotal = round2(probateInventoryTotal + val);
    } else {
      nonProbateTotal = round2(nonProbateTotal + val);
    }
    totalEncumbrances = round2(totalEncumbrances + enc);
  }

  let receiptsTotal = 0;
  for (const [idx, r] of scheduleB.entries()) {
    const amt = round2(Number(r.amount) || 0);
    if (amt < 0) errors.push(`Schedule B receipt #${idx + 1} has negative amount (${amt}).`);
    receiptsTotal = round2(receiptsTotal + amt);
  }

  let gainsTotal = 0;
  let lossesTotal = 0;
  const computedScheduleC = scheduleC.map((c) => {
    const res = calcScheduleCGainLoss(c);
    gainsTotal = round2(gainsTotal + res.gain);
    lossesTotal = round2(lossesTotal + res.loss);
    return { ...c, ...res };
  });

  let paidDisbursementsTotal = 0;
  let pendingClaimsTotal = 0;
  let disputedClaimsTotal = 0;
  for (const [idx, d] of scheduleD.entries()) {
    const amt = round2(Number(d.amount) || 0);
    if (amt < 0) errors.push(`Schedule D disbursement #${idx + 1} has negative amount (${amt}).`);
    const status = d.status || 'Paid';
    if (status === 'Paid') {
      paidDisbursementsTotal = round2(paidDisbursementsTotal + amt);
    } else if (status === 'Pending') {
      pendingClaimsTotal = round2(pendingClaimsTotal + amt);
    } else {
      disputedClaimsTotal = round2(disputedClaimsTotal + amt);
    }
  }

  let distributionsTotal = 0;
  for (const [idx, e] of scheduleE.entries()) {
    const amt = round2(Number(e.amount) || 0);
    if (amt < 0) errors.push(`Schedule E distribution #${idx + 1} has negative amount (${amt}).`);
    distributionsTotal = round2(distributionsTotal + amt);
  }

  let assetsOnHandCarryTotal = 0;
  let assetsOnHandMarketTotal = 0;
  for (const [idx, f] of scheduleF.entries()) {
    const carry = round2(Number(f.carryValue) || 0);
    const fmv = round2(
      f.currentFairMarketValue !== undefined ? Number(f.currentFairMarketValue) : carry
    );
    if (carry < 0) errors.push(`Schedule F asset #${idx + 1} has negative carryValue (${carry}).`);
    assetsOnHandCarryTotal = round2(assetsOnHandCarryTotal + carry);
    assetsOnHandMarketTotal = round2(assetsOnHandMarketTotal + fmv);
  }

  const totalCharges = round2(probateInventoryTotal + receiptsTotal + gainsTotal);
  const totalCredits = round2(
    lossesTotal + paidDisbursementsTotal + distributionsTotal + assetsOnHandCarryTotal
  );
  const expectedEndingBalance = round2(
    probateInventoryTotal +
      receiptsTotal +
      gainsTotal -
      paidDisbursementsTotal -
      lossesTotal -
      distributionsTotal
  );
  const variance = round2(totalCharges - totalCredits);
  const isBalanced = Math.abs(variance) < 0.005;

  if (!isBalanced) {
    errors.push(
      `Accounting OUT OF BALANCE by ${formatCurrency(variance)}: Total Charges (${formatCurrency(totalCharges)}) != Total Credits (${formatCurrency(totalCredits)}). Expected Schedule F Carry Balance: ${formatCurrency(expectedEndingBalance)}, Reported: ${formatCurrency(assetsOnHandCarryTotal)}.`
    );
  }
  if (pendingClaimsTotal > 0) {
    warnings.push(
      `There are ${formatCurrency(pendingClaimsTotal)} in Pending creditor claims on Schedule D (reserve before final distribution).`
    );
  }
  if (disputedClaimsTotal > 0) {
    warnings.push(
      `There are ${formatCurrency(disputedClaimsTotal)} in Disputed claims on Schedule D.`
    );
  }

  // Optional statutory fee preview if stateCode is present
  let statutoryFeeSummary = null;
  if (estate.stateCode && STATUTORY_PROBATE_STATES[String(estate.stateCode).toUpperCase()]) {
    // California & most statutory states compute fee base on Inventory + Receipts + Gains - Losses
    const statutoryFeeBase = round2(
      Math.max(0, probateInventoryTotal + receiptsTotal + gainsTotal - lossesTotal)
    );
    statutoryFeeSummary = calculateStatutoryFee(estate.stateCode, statutoryFeeBase);
  }

  return {
    estateName: estate.estateName || 'Decedent Estate',
    caseNumber: estate.caseNumber || '',
    stateCode: estate.stateCode ? String(estate.stateCode).toUpperCase() : null,
    accountingPeriod: estate.accountingPeriod || '',
    isBalanced,
    variance,
    charges: {
      beginningProbateInventory: probateInventoryTotal,
      receipts: receiptsTotal,
      gainsOnSales: gainsTotal,
      totalCharges,
    },
    credits: {
      lossesOnSales: lossesTotal,
      paidDisbursements: paidDisbursementsTotal,
      distributions: distributionsTotal,
      endingAssetsOnHandCarry: assetsOnHandCarryTotal,
      totalCredits,
    },
    expectedEndingBalance,
    nonProbateAssets: nonProbateTotal,
    grossTaxableEstate: round2(probateInventoryTotal + nonProbateTotal),
    totalEncumbrances,
    pendingClaimsTotal,
    disputedClaimsTotal,
    endingAssetsOnHandFmv: assetsOnHandMarketTotal,
    scheduleCComputed: computedScheduleC,
    statutoryFeeSummary,
    errors,
    warnings,
  };
}

/**
 * Calculate graduated statutory executor & attorney fees for a supported US state.
 */
export function calculateStatutoryFee(stateCode, estateValue) {
  const code = String(stateCode || '').trim().toUpperCase();
  const rule = STATUTORY_PROBATE_STATES[code];
  if (!rule) {
    const supported = Object.keys(STATUTORY_PROBATE_STATES).join(', ');
    throw new Error(
      `Unsupported statutory state "${stateCode}". Supported states: ${supported}`
    );
  }

  const value = Math.max(0, Number(estateValue));
  if (!Number.isFinite(value)) {
    throw new Error('estateValue must be a finite non-negative number.');
  }

  let prevCap = 0;
  let remaining = value;
  let executorFee = 0;
  const brackets = [];

  for (const b of rule.brackets) {
    if (remaining <= 0) break;
    const width = b.upTo === null ? remaining : Math.max(0, b.upTo - prevCap);
    const taxableAmount = Math.min(remaining, width);
    const feeAmount = round2(taxableAmount * b.rate);
    executorFee = round2(executorFee + feeAmount);
    brackets.push({
      label: b.label,
      rate: b.rate,
      taxableAmount: round2(taxableAmount),
      feeAmount,
    });
    remaining -= taxableAmount;
    if (b.upTo !== null) prevCap = b.upTo;
  }

  // Florida § 733.6171 has statutory flat floors for small estates under $100k for attorneys
  let attorneyFeeStatutory = null;
  if (rule.attorneyFeeMatchesStatutory) {
    if (code === 'FL' && value <= 100000) {
      if (value === 0) attorneyFeeStatutory = 0;
      else if (value <= 40000) attorneyFeeStatutory = 1500;
      else if (value <= 70000) attorneyFeeStatutory = 2250;
      else attorneyFeeStatutory = 3000;
    } else {
      attorneyFeeStatutory = executorFee;
    }
  }

  const combinedStatutoryFee =
    attorneyFeeStatutory !== null ? round2(executorFee + attorneyFeeStatutory) : null;
  const effectiveExecutorPct = value > 0 ? Number(((executorFee / value) * 100).toFixed(4)) : 0;

  return {
    stateCode: rule.code,
    stateName: rule.name,
    feeType: rule.feeType,
    statuteCitation: rule.statuteCitation,
    estateValue: round2(value),
    executorFee,
    effectiveExecutorPct,
    attorneyFeeMatchesStatutory: rule.attorneyFeeMatchesStatutory,
    attorneyFeeStatutory,
    combinedStatutoryFee,
    attorneyFeeNote: rule.attorneyFeeNote,
    feeBaseNote: rule.feeBaseNote,
    smallEstateLimit: rule.smallEstateLimit,
    qualifiesForSmallEstate: value <= rule.smallEstateLimit,
    accountingForm: rule.accountingForm,
    brackets,
  };
}

export function formatAccountingMarkdown(res) {
  const statusBadge = res.isBalanced
    ? 'BALANCED ($0.00 Variance)'
    : `OUT OF BALANCE (Variance: ${formatCurrency(res.variance)})`;

  const lines = [
    `# Fiduciary Estate Accounting Validation — ${res.estateName}`,
    '',
    `- **Reconciliation Status:** **${statusBadge}**`,
    res.caseNumber || res.accountingPeriod
      ? `- **Case:** ${res.caseNumber || 'N/A'} | **Period:** ${res.accountingPeriod || 'N/A'}${res.stateCode ? ` | **State:** ${res.stateCode}` : ''}`
      : `- **State:** ${res.stateCode || 'Unspecified'}`,
    `- **Probate Inventory:** ${formatCurrency(res.charges.beginningProbateInventory)} | **Non-Probate Assets:** ${formatCurrency(res.nonProbateAssets)} | **Gross Taxable Estate:** ${formatCurrency(res.grossTaxableEstate)}`,
    '',
    '## Summary of Account (Schedules A–F)',
    '',
    '| Side | Schedule | Description | Amount |',
    '| :--- | :--- | :--- | ---: |',
    `| **Charges** | Schedule A | Beginning Probate Inventory | ${formatCurrency(res.charges.beginningProbateInventory)} |`,
    `| **Charges** | Schedule B | Receipts & Income | ${formatCurrency(res.charges.receipts)} |`,
    `| **Charges** | Schedule C | Gains on Sales | ${formatCurrency(res.charges.gainsOnSales)} |`,
    `| **Charges** | **TOTAL** | **Total Charges** | **${formatCurrency(res.charges.totalCharges)}** |`,
    `| **Credits** | Schedule C | Losses on Sales | ${formatCurrency(res.credits.lossesOnSales)} |`,
    `| **Credits** | Schedule D | Paid Disbursements & Claims | ${formatCurrency(res.credits.paidDisbursements)} |`,
    `| **Credits** | Schedule E | Distributions to Beneficiaries | ${formatCurrency(res.credits.distributions)} |`,
    `| **Credits** | Schedule F | Ending Assets on Hand (Carry Value) | ${formatCurrency(res.credits.endingAssetsOnHandCarry)} |`,
    `| **Credits** | **TOTAL** | **Total Credits** | **${formatCurrency(res.credits.totalCredits)}** |`,
    `| **Check** | **Variance** | **Total Charges − Total Credits** | **${formatCurrency(res.variance)}** |`,
  ];

  if (res.statutoryFeeSummary) {
    const f = res.statutoryFeeSummary;
    lines.push(
      '',
      `## Statutory Fee Preview (${f.stateName} — ${f.statuteCitation})`,
      '',
      `- **Fee Base:** ${formatCurrency(f.estateValue)} | **Executor Fee:** **${formatCurrency(f.executorFee)}** (${formatPct(f.effectiveExecutorPct)})` +
        (f.attorneyFeeStatutory !== null
          ? ` | **Parallel Statutory Attorney Fee:** **${formatCurrency(f.attorneyFeeStatutory)}** | **Combined:** **${formatCurrency(f.combinedStatutoryFee)}**`
          : '')
    );
  }

  if (res.errors.length > 0) {
    lines.push('', '## Errors');
    for (const e of res.errors) lines.push(`- ${e}`);
  }
  if (res.warnings.length > 0) {
    lines.push('', '## Warnings');
    for (const w of res.warnings) lines.push(`- ${w}`);
  }

  return lines.join('\n');
}

export function formatFeeMarkdown(res) {
  const lines = [
    `# Statutory Probate Fee — ${res.stateName} (${res.statuteCitation})`,
    '',
    `- **Probate Estate Value:** ${formatCurrency(res.estateValue)} | **Fee Structure:** \`${res.feeType}\``,
    `- **Statutory Executor / PR Fee:** **${formatCurrency(res.executorFee)}** (${formatPct(res.effectiveExecutorPct)} effective)`,
    res.attorneyFeeStatutory !== null
      ? `- **Statutory Attorney Fee:** **${formatCurrency(res.attorneyFeeStatutory)}** | **Combined Executor + Attorney:** **${formatCurrency(res.combinedStatutoryFee)}**`
      : `- **Attorney Fee:** ${res.attorneyFeeNote}`,
    `- **Small Estate Affidavit Threshold:** ${formatCurrency(res.smallEstateLimit)} (${res.qualifiesForSmallEstate ? 'Qualifies' : 'Exceeds Limit'})`,
    `- **Court Accounting Form:** ${res.accountingForm}`,
    '',
    '| Bracket | Rate | Estate Value in Bracket | Fee |',
    '| :--- | ---: | ---: | ---: |',
  ];

  for (const b of res.brackets) {
    lines.push(
      `| ${b.label} | ${formatPct(b.rate * 100)} | ${formatCurrency(b.taxableAmount)} | ${formatCurrency(b.feeAmount)} |`
    );
  }

  return lines.join('\n');
}
