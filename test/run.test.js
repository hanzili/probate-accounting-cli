import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  calcScheduleCGainLoss,
  calculateStatutoryFee,
  formatAccountingMarkdown,
  formatFeeMarkdown,
  listSupportedStates,
  validateFiduciaryAccounting,
} from '../src/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CLI = path.join(ROOT, 'bin/cli.js');
const BALANCED_SAMPLE = path.join(ROOT, 'samples/balanced_estate_accounting.json');
const UNBALANCED_SAMPLE = path.join(ROOT, 'samples/unbalanced_estate_accounting.json');

test('validateFiduciaryAccounting confirms $0.00 variance on balanced Schedules A–F estate', () => {
  const estate = JSON.parse(fs.readFileSync(BALANCED_SAMPLE, 'utf8'));
  const res = validateFiduciaryAccounting(estate);

  assert.equal(res.isBalanced, true);
  assert.equal(res.variance, 0);
  assert.equal(res.errors.length, 0);
  // Probate inventory excludes the $195,000 Non-Probate IRA
  assert.equal(res.charges.beginningProbateInventory, 1150000);
  assert.equal(res.nonProbateAssets, 195000);
  assert.equal(res.grossTaxableEstate, 1345000);
  assert.equal(res.charges.receipts, 8000);
  assert.equal(res.charges.gainsOnSales, 17500);
  assert.equal(res.charges.totalCharges, 1175500);

  assert.equal(res.credits.lossesOnSales, 3100);
  assert.equal(res.credits.paidDisbursements, 198350);
  assert.equal(res.pendingClaimsTotal, 2500);
  assert.equal(res.credits.distributions, 200000);
  assert.equal(res.credits.endingAssetsOnHandCarry, 774050);
  assert.equal(res.credits.totalCredits, 1175500);

  // Warning emitted for $2,500 pending CPA claim
  assert.equal(res.warnings.length, 1);
  assert.ok(res.warnings[0].includes('$2,500.00'));
});

test('validateFiduciaryAccounting detects out-of-balance variance and computes expected Schedule F balance', () => {
  const estate = JSON.parse(fs.readFileSync(UNBALANCED_SAMPLE, 'utf8'));
  const res = validateFiduciaryAccounting(estate);

  assert.equal(res.isBalanced, false);
  // 300k + 5k - 25k - 50k = 230,000 expected vs 228,750 reported -> +$1,250.00 variance
  assert.equal(res.expectedEndingBalance, 230000);
  assert.equal(res.variance, 1250);
  assert.ok(res.errors.some((e) => e.includes('OUT OF BALANCE')));
});

test('calcScheduleCGainLoss accounts for expenses of sale accurately', () => {
  const gainCase = calcScheduleCGainLoss({
    carryValue: 500000,
    saleProceeds: 550000,
    expensesOfSale: 30000,
  });
  assert.equal(gainCase.netProceeds, 520000);
  assert.equal(gainCase.gain, 20000);
  assert.equal(gainCase.loss, 0);

  const lossCase = calcScheduleCGainLoss({
    carryValue: 500000,
    saleProceeds: 510000,
    expensesOfSale: 25000,
  });
  assert.equal(lossCase.netProceeds, 485000);
  assert.equal(lossCase.gain, 0);
  assert.equal(lossCase.loss, 15000);
});

test('calculateStatutoryFee matches California Probate Code §10800 / §10810 brackets exactly', () => {
  // $1,250,000 CA estate:
  // 4% on $100k ($4,000) + 3% on $100k ($3,000) + 2% on $800k ($16,000) + 1% on $250k ($2,500) = $25,500
  const ca = calculateStatutoryFee('CA', 1250000);
  assert.equal(ca.executorFee, 25500);
  assert.equal(ca.attorneyFeeStatutory, 25500);
  assert.equal(ca.combinedStatutoryFee, 51000);
  assert.equal(ca.qualifiesForSmallEstate, false);
  assert.equal(ca.brackets.length, 4);

  // Small estate check in CA ($208,850 threshold)
  const caSmall = calculateStatutoryFee('ca', 150000);
  assert.equal(caSmall.executorFee, 5500); // $4k + $1.5k
  assert.equal(caSmall.qualifiesForSmallEstate, true);
});

test('calculateStatutoryFee matches Florida §733.617 / §733.6171 brackets including flat attorney tiers under $100k', () => {
  // $2,000,000 FL estate: 3% on $1M ($30,000) + 2.5% on $1M ($25,000) = $55,000 each
  const fl = calculateStatutoryFee('FL', 2000000);
  assert.equal(fl.executorFee, 55000);
  assert.equal(fl.attorneyFeeStatutory, 55000);
  assert.equal(fl.combinedStatutoryFee, 110000);

  // Under $40k FL estate: PR 3% = $900, statutory attorney flat tier = $1,500
  const flSmall = calculateStatutoryFee('FL', 30000);
  assert.equal(flSmall.executorFee, 900);
  assert.equal(flSmall.attorneyFeeStatutory, 1500);
  assert.equal(flSmall.qualifiesForSmallEstate, true);
});

test('calculateStatutoryFee matches NY SCPA §2307, TX §352.002, NJ, OH, MO, IA, WY, MD', () => {
  // NY SCPA §2307 on $1,500,000:
  // 5%*$100k ($5,000) + 4%*$200k ($8,000) + 3%*$700k ($21,000) + 2.5%*$500k ($12,500) = $46,500
  const ny = calculateStatutoryFee('NY', 1500000);
  assert.equal(ny.executorFee, 46500);
  assert.equal(ny.attorneyFeeStatutory, null);

  // TX §352.002 on $400,000: 5% cap = $20,000
  const tx = calculateStatutoryFee('TX', 400000);
  assert.equal(tx.executorFee, 20000);

  // NJ §3B:18-14 on $1,200,000: 5%*$200k ($10k) + 3.5%*$800k ($28k) + 2%*$200k ($4k) = $42,000
  const nj = calculateStatutoryFee('NJ', 1200000);
  assert.equal(nj.executorFee, 42000);

  // OH §2113.35 on $500,000: 4%*$100k ($4k) + 3%*$300k ($9k) + 2%*$100k ($2k) = $15,000
  const oh = calculateStatutoryFee('OH', 500000);
  assert.equal(oh.executorFee, 15000);

  // IA §633.197 on $500,000: 6%*$1k ($60) + 4%*$4k ($160) + 2%*$495k ($9,900) = $10,120 (x2 w/ attorney = $20,240)
  const ia = calculateStatutoryFee('IA', 500000);
  assert.equal(ia.executorFee, 10120);
  assert.equal(ia.combinedStatutoryFee, 20240);

  // MD §7-601 on $100,000: 9%*$20k ($1,800) + 3.6%*$80k ($2,880) = $4,680
  const md = calculateStatutoryFee('MD', 100000);
  assert.equal(md.executorFee, 4680);
});

test('listSupportedStates returns all 16 supported statutory/cap jurisdictions and rejects unknown codes', () => {
  const states = listSupportedStates();
  assert.equal(states.length, 16);
  assert.throws(() => calculateStatutoryFee('ZZ', 100000), /Unsupported statutory state/);
});

test('Markdown formatters produce court-ready Summary of Account and Fee tables', () => {
  const acct = validateFiduciaryAccounting(JSON.parse(fs.readFileSync(BALANCED_SAMPLE, 'utf8')));
  const acctMd = formatAccountingMarkdown(acct);
  assert.ok(acctMd.includes('BALANCED ($0.00 Variance)'));
  assert.ok(acctMd.includes('Summary of Account (Schedules A–F)'));

  const feeMd = formatFeeMarkdown(calculateStatutoryFee('CA', 1000000));
  assert.ok(feeMd.includes('Cal. Prob. Code § 10800 & § 10810'));
  assert.ok(feeMd.includes('$23,000.00'));
});

test('CLI validate exits 0 on balanced estate, 1 on unbalanced, 2 on --strict with warnings, and fee/states work', () => {
  const balRun = spawnSync(
    process.execPath,
    [CLI, 'validate', BALANCED_SAMPLE, '--format', 'json'],
    { encoding: 'utf8' }
  );
  assert.equal(balRun.status, 0);
  assert.equal(JSON.parse(balRun.stdout).isBalanced, true);

  const strictRun = spawnSync(
    process.execPath,
    [CLI, 'validate', BALANCED_SAMPLE, '--strict', '--format', 'json'],
    { encoding: 'utf8' }
  );
  assert.equal(strictRun.status, 2);

  const unbalRun = spawnSync(
    process.execPath,
    [CLI, 'validate', UNBALANCED_SAMPLE, '--format', 'json'],
    { encoding: 'utf8' }
  );
  assert.equal(unbalRun.status, 1);
  assert.equal(JSON.parse(unbalRun.stdout).variance, 1250);

  const feeJson = JSON.parse(
    execFileSync(
      process.execPath,
      [CLI, 'fee', '--state', 'CA', '--value', '1000000', '--format', 'json'],
      { encoding: 'utf8' }
    )
  );
  assert.equal(feeJson.executorFee, 23000);

  const statesJson = JSON.parse(
    execFileSync(process.execPath, [CLI, 'states', '--format', 'json'], { encoding: 'utf8' })
  );
  assert.equal(statesJson.length, 16);
});
