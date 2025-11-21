import { ApiPromise, WsProvider } from '@polkadot/api';
import _ from 'lodash';
import { Command } from 'commander';

const program = new Command();

program
  .requiredOption('--stash <stash>', 'Validator stash address')
  .requiredOption('--dnNominator <dnNominator>', 'DN nominator address')
  .requiredOption('--era <era>', 'Era index number', (value) => parseInt(value, 10))
  .option('--provider <provider>', 'WebSocket provider URL', 'wss://polkadot-asset-hub-rpc.polkadot.io');

program.parse(process.argv);

const options = program.opts();
const provider = options.provider;
const stash = options.stash;
const dnNominator = options.dnNominator;
const eraIndex = options.era;

const wsProvider = new WsProvider(provider);
const api = await ApiPromise.create({ provider: wsProvider });

const pointsCall = await api.query.staking.erasRewardPoints(eraIndex);
const totalEraPoints = pointsCall.total.toNumber();
const numValidators = _.keys(pointsCall.individual.toJSON()).length;
const averageEraPoints = totalEraPoints / numValidators;
const stashPoints = pointsCall.individual.toJSON()[stash] || 0;

const differencePoint = averageEraPoints - stashPoints;
const differencePointInPercentage = (differencePoint / averageEraPoints) * 100;

const totalEraRewardsCall = await api.query.staking.erasValidatorReward(eraIndex);
const totalEraRewards = totalEraRewardsCall.toJSON() / 1e10; // Converts to DOT

const dotPerPoint = totalEraRewards / totalEraPoints;

const validatorRewards = dotPerPoint * stashPoints;
const missValidatorRewards = dotPerPoint * differencePoint;

const stakingEraOverviewCall = await api.query.staking.erasStakersOverview(eraIndex, stash);

const stakingErasStakersPagedCall = await api.query.staking.erasStakersPaged(eraIndex, stash, 0);
const stakingEraOverviewTotal = stakingEraOverviewCall.toJSON().total / 1e10;
let dnNominatorStake = 0;
let othersStake = 0;
for (const who of stakingErasStakersPagedCall.toJSON().others) {
    if (who.who === dnNominator) {
        dnNominatorStake = who.value / 1e10;
    } else {
        othersStake += who.value / 1e10;
    }
}

const dnShareToTotal = dnNominatorStake / stakingEraOverviewTotal;
const othersShareToTotal = othersStake / stakingEraOverviewTotal;

const missedDNReward = dnShareToTotal * missValidatorRewards;
const missedOthersReward = othersShareToTotal * missValidatorRewards;

const validatorCall = await api.query.staking.validators(stash);
const validatorCommission = validatorCall.toJSON().commission / 1000000000;

const missedDNRewardWithoutCommission = missedDNReward * (1 - validatorCommission);
const missedOthersRewardWithoutCommission = missedOthersReward * (1 - validatorCommission);

console.log('\n============================================================');
console.log(` Reimbursement summary for era ${eraIndex}`);
console.log(` The bad boy: ${stash} (commission ${validatorCommission*100}%)`);
console.log(` The DN nominator: ${dnNominator}`);
console.log('============================================================');
console.log(` Total era points          : ${totalEraPoints}`);
console.log(` Number of validators      : ${numValidators}`);
console.log(` Average points / validator: ${averageEraPoints}`);
console.log(` Points completed          : ${stashPoints}`);
console.log(` Points missed (from avg)  : ${differencePoint} (${differencePointInPercentage.toFixed(2)}%)`);
console.log('------------------------------------------------------------');
console.log(` Total era rewards (DOT)   : ${totalEraRewards}`);
console.log(` DOT per point             : ${dotPerPoint}`);
console.log(` Validator rewards (DOT)   : ${validatorRewards}`);
console.log(` Missed validator rewards  : ${missValidatorRewards}`);
console.log('------------------------------------------------------------');
console.log(` Total stake (DOT)         : ${stakingEraOverviewTotal}`);
console.log(` DN stake (DOT)            : ${dnNominatorStake}`);
console.log(` Others stake (DOT)        : ${othersStake}`);
console.log(` DN share of total         : ${dnShareToTotal}`);
console.log(` Others share of total     : ${othersShareToTotal}`);
console.log('------------------------------------------------------------');
console.log(` Missed DN reward (DOT)    : ${missedDNReward}`);
console.log(` Missed others reward (DOT): ${missedOthersReward}`);
console.log('============================================================');
console.log(`>>> MISSED DN REWARD (NO COMMISSION): ${missedDNRewardWithoutCommission} DOT <<<`);
console.log('============================================================');
console.log(` Missed others (no comm.)  : ${missedOthersRewardWithoutCommission} DOT`);

api.disconnect();
