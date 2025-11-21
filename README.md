# DN Era Reimbursement Calculator

A small Node.js script to estimate missed staking rewards for a "DN nominator" on Polkadot Asset Hub for a given era.

The script connects to a Polkadot node, reads staking data for a validator stash and one specific nominator, and prints a summary.

## Prerequisites

- Node.js (v18+ recommended)
- Yarn or npm

## Installation

From the project directory:

```bash
npm install
# or
yarn install
```

## Usage

The script is `calc.mjs` and is executed with Node. It expects:

- `--stash` (required): validator stash address
- `--dnNominator` (required): DN nominator address
- `--era` (required): era index number (integer)
- `--provider` (optional): WebSocket endpoint for the Polkadot Asset Hub node

If `--provider` is omitted, it defaults to:

```text
wss://polkadot-asset-hub-rpc.polkadot.io
```

### Basic examples

Using the default provider:

```bash
node calc.mjs \
  --stash <validator_stash> \
  --dnNominator <dn_nominator> \
  --era <era_index>
```

## Output

The script prints a summary similar to:

```text
============================================================
 Reimbursement summary for era <era_index>
 The bad boy: <validator-stash> (commission <commission> %)
 The DN nominator: <dn-nominator>
============================================================
 Total era points          : ...
 Number of validators      : ...
 Average points / validator: ...
 Points completed          : ...
 Points missed (from avg)  : ... (...%)
------------------------------------------------------------
 Total era rewards (DOT)   : ...
 DOT per point             : ...
 Validator rewards (DOT)   : ...
 Missed validator rewards  : ...
------------------------------------------------------------
 Total stake (DOT)         : ...
 DN stake (DOT)            : ...
 Others stake (DOT)        : ...
 DN share of total         : ...
 Others share of total     : ...
------------------------------------------------------------
 Missed DN reward (DOT)    : ...
 Missed others reward (DOT): ...
============================================================
>>> MISSED DN REWARD (NO COMMISSION): <value> DOT <<<
============================================================
 Missed others (no comm.)  : <value> DOT
```

The

```text
MISSED DN REWARD (NO COMMISSION)
```

shows the DN nominator's missed reward after removing the validator's commission.
