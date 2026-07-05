const { loadConfig, configExists } = require('./config');
const { runSetup } = require('./setup');
const { runCheck } = require('./run-once');

function startScheduler() {
  const config = loadConfig();
  const minutes = config.checkIntervalMinutes || 60;
  const intervalMs = minutes * 60 * 1000;

  console.log('SAVE Case Check Tool started.');
  console.log(`Checking every ${minutes} minute(s). Press Ctrl+C to stop.\n`);

  const tick = async () => {
    try {
      await runCheck();
    } catch (error) {
      console.error(`[${new Date().toLocaleString()}] Check failed:`, error.message);
    }
  };

  tick();
  setInterval(tick, intervalMs);
}

async function main() {
  const command = process.argv[2] || 'start';

  if (command === 'setup') {
    await runSetup();
    return;
  }

  if (!configExists()) {
    console.error('No config.json found. Run: npm run setup');
    process.exit(1);
  }

  if (command === 'check') {
    try {
      await runCheck();
    } catch (error) {
      console.error('Check failed:', error.message);
      process.exit(1);
    }
    return;
  }

  if (command === 'start') {
    startScheduler();
    return;
  }

  console.log('Usage:');
  console.log('  npm run setup   # interactive configuration');
  console.log('  npm start       # run hourly monitor');
  console.log('  npm run check   # run a single check now');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
