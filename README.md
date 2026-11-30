# probate-accounting-cli

A zero-dependency Node.js CLI & ESM library (`probate-acct`) for probate attorneys, paralegals, and personal representatives to **validate Double-Entry Fiduciary Estate Accountings (Schedules A–F)** asserting `$0.00` court reconciliation variance and compute **Statutory Probate Executor & Attorney Fees** across 16 major statutory & percentage-cap US states (`CA §10810`, `FL §733.6171`, `NY SCPA §2307`, `TX §352.002`, `NJ`, `OH`, `MO`, `IA`, `WY`, `MD`, `NV`, `AR`, `LA`, `KY`, `AL`, `DE`).

> **Prefer an interactive browser-local probate desk with all 50-state fee calculators, Per Stirpes heir splits, and court-ready PDF/Excel exports with zero server uploads?**
> Try **[ProbateSheet (`https://probate.hanzilla.co`)](https://probate.hanzilla.co)** — 100% browser-local probate fiduciary accounting & 50-state statutory fee suite.

## What It Models

- **Double-Entry Fiduciary Estate Accounting Validator (`validate`):**
  - Verifies the universal probate court reconciliation identity across **Schedules A–F**:
    `Beginning Probate Inventory (A) + Receipts (B) + Gains on Sales (C) − Losses on Sales (C) − Paid Disbursements (D) − Distributions (E) = Ending Assets on Hand Carry Value (F)`
  - Separates **Probate** from **Non-Probate** (POD/TOD/IRA) assets on Schedule A, computes exact net proceeds and gain/loss after expenses of sale on Schedule C, separates `Paid` vs. `Pending` vs. `Disputed` creditor claims on Schedule D, and exits with code `1` whenever variance ≠ `$0.00` (or code `2` under `--strict` when warnings like pending claims exist).
- **Statutory Probate Fee Calculator (`fee` & `states`):**
  - Graduated statutory brackets & parallel attorney fee rules for **16 statutory / percentage-cap states**:
    - **CA** (`Cal. Prob. Code § 10800 & § 10810` — 4% / 3% / 2% / 1% / 0.5% / 0.25%, parallel statutory attorney fee)
    - **FL** (`Fla. Stat. § 733.617 & § 733.6171` — 3% / 2.5% / 2% / 1.5%, including flat attorney tiers under $100k)
    - **NY** (`NY SCPA § 2307` — 5% / 4% / 3% / 2.5% / 2%)
    - **TX** (`Tex. Est. Code § 352.002` — 5% receipts/disbursements cap)
    - Plus **NJ**, **OH**, **MO**, **IA**, **WY**, **MD**, **NV**, **AR**, **LA**, **KY**, **AL**, and **DE**.

## Quick Usage

```bash
# 1. Validate a balanced California estate accounting (exits 0 when variance === $0.00)
node bin/cli.js validate samples/balanced_estate_accounting.json

# Fail CI / pre-filing check if out of balance (exits 1 with exact discrepancy)
node bin/cli.js validate samples/unbalanced_estate_accounting.json

# 2. Calculate statutory executor & attorney fees (CA §10810, FL §733.6171, NY SCPA §2307, TX §352.002)
node bin/cli.js fee --state CA --value 1250000
node bin/cli.js fee --state NY --value 1500000 --format json

# 3. List all 16 supported statutory states & small-estate thresholds
node bin/cli.js states
```

### Library Usage (ESM)

```js
import {
  validateFiduciaryAccounting,
  calculateStatutoryFee,
} from 'probate-accounting-cli';

const fee = calculateStatutoryFee('CA', 1_250_000);
console.log(fee.executorFee, fee.combinedStatutoryFee); // 25500, 51000
```

## Running Tests

```bash
npm test
```

## License

MIT — see [LICENSE](LICENSE).
