#!/usr/bin/env node
import fs from 'node:fs';
import {
  calculateStatutoryFee,
  formatAccountingMarkdown,
  formatFeeMarkdown,
  listSupportedStates,
  validateFiduciaryAccounting,
} from '../src/index.js';

const VERSION = '1.0.0';

function printHelp() {
  console.log(`probate-acct v${VERSION} — Double-Entry Fiduciary Estate Accounting (Schedules A–F) & Statutory Probate Fee CLI

Usage:
  probate-acct validate <estate.json> [--strict] [--format md|json]
  probate-acct fee --state <CODE> --value <amount> [--format md|json]
  probate-acct states [--format md|json]

Options:
  --state <CODE>        Two-letter US state code (e.g., CA, FL, NY, TX, NJ, OH, MO, IA, WY, MD, NV, AR, LA, KY, AL, DE)
  --value <number>      Gross probate estate value in USD
  --strict              Exit with code 2 if validation has warnings (out-of-balance always exits 1)
  --format <md|json>    Output format: md (Markdown) or json (default: md)
  -v, --version         Print version
  -h, --help            Show this help message

Interactive Browser GUI (Schedules A–F, 50-State Probate Fees, Per Stirpes Splits & Court PDF/Excel):
  https://probate.hanzilla.co
`);
}

function parseFlags(args) {
  const flags = { format: 'md', strict: false };
  const positionals = [];
  for (let i = 0; i < args.length; i += 1) {
    const a = args[i];
    const next = () => {
      if (i + 1 >= args.length) throw new Error(`Missing value for ${a}`);
      i += 1;
      return args[i];
    };
    if (a === '-h' || a === '--help') flags.help = true;
    else if (a === '-v' || a === '--version') flags.version = true;
    else if (a === '--format') flags.format = next().toLowerCase();
    else if (a === '--state') flags.state = next();
    else if (a === '--value') flags.value = Number(next());
    else if (a === '--strict') flags.strict = true;
    else if (a.startsWith('-')) throw new Error(`Unknown option: ${a}`);
    else positionals.push(a);
  }
  if (!['md', 'markdown', 'json'].includes(flags.format)) {
    throw new Error('--format must be "md" or "json".');
  }
  return { flags, positionals };
}

function main() {
  const argv = process.argv.slice(2);
  if (argv.length === 0 || argv.includes('-h') || argv.includes('--help')) {
    printHelp();
    process.exit(0);
  }
  if (argv.includes('-v') || argv.includes('--version')) {
    console.log(VERSION);
    process.exit(0);
  }

  const cmd = argv[0];
  const { flags, positionals } = parseFlags(argv.slice(1));

  if (cmd === 'validate') {
    if (!positionals[0]) throw new Error('validate requires an input JSON file path.');
    const estate = JSON.parse(fs.readFileSync(positionals[0], 'utf8'));
    const result = validateFiduciaryAccounting(estate);
    console.log(
      flags.format === 'json'
        ? JSON.stringify(result, null, 2)
        : formatAccountingMarkdown(result)
    );
    if (!result.isBalanced || result.errors.length > 0) {
      process.exit(1);
    }
    if (flags.strict && result.warnings.length > 0) {
      process.exit(2);
    }
    return;
  }

  if (cmd === 'fee') {
    if (!flags.state || !Number.isFinite(flags.value)) {
      throw new Error('fee requires --state <CODE> and --value <number>.');
    }
    const result = calculateStatutoryFee(flags.state, flags.value);
    console.log(
      flags.format === 'json'
        ? JSON.stringify(result, null, 2)
        : formatFeeMarkdown(result)
    );
    return;
  }

  if (cmd === 'states') {
    const states = listSupportedStates();
    if (flags.format === 'json') {
      console.log(JSON.stringify(states, null, 2));
    } else {
      console.log('| State | Code | Type | Statute | Parallel Attorney Fee | Small Estate Limit |');
      console.log('| :--- | :--- | :--- | :--- | :--- | ---: |');
      for (const s of states) {
        console.log(
          `| ${s.name} | ${s.code} | ${s.feeType} | ${s.statuteCitation} | ${s.attorneyFeeMatchesStatutory ? 'Yes' : 'No'} | $${s.smallEstateLimit.toLocaleString('en-US')} |`
        );
      }
    }
    return;
  }

  throw new Error(`Unknown command "${cmd}". Run "probate-acct --help" for usage.`);
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
