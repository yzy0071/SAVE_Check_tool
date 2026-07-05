const { loadConfig, loadState, saveState } = require('./config');
const { checkCaseStatus, matchesTargetStatus } = require('./checker');
const { notifyStatusChange } = require('./notify');

async function runCheck({ quiet = false } = {}) {
  const config = loadConfig();
  const state = loadState();
  const log = quiet ? () => {} : console.log;

  log(`[${new Date().toLocaleString()}] Checking SAVE case status...`);

  const result = await checkCaseStatus(config);
  const { status } = result;
  const shouldNotify = matchesTargetStatus(status, config.notifyOnStatus);
  const statusChanged = state.lastStatus !== status;

  log(`Status: ${status}`);

  const nextState = {
    lastStatus: status,
    lastCheckedAt: result.checkedAt,
    notifiedAt: state.notifiedAt,
  };

  if (shouldNotify && statusChanged) {
    log('Target status detected — sending notifications...');
    const notifyResults = await notifyStatusChange(config, {
      status,
      caseNumber: config.case.verificationCaseNumber,
    });
    nextState.notifiedAt = new Date().toISOString();
    log('Notification results:', JSON.stringify(notifyResults, null, 2));
  } else if (shouldNotify) {
    log('Target status unchanged — skipping duplicate notification.');
  } else {
    log('Status is not a notification target yet.');
  }

  saveState(nextState);
  return { ...result, notified: shouldNotify && statusChanged };
}

module.exports = { runCheck };
