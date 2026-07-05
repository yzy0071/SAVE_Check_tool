const readline = require('readline/promises');
const { stdin: input, stdout: output } = require('process');
const { DEFAULT_CONFIG, saveConfig, configExists } = require('./config');

function askYesNo(rl, question, defaultYes = true) {
  const hint = defaultYes ? 'Y/n' : 'y/N';
  return rl.question(`${question} (${hint}): `).then((answer) => {
    const normalized = answer.trim().toLowerCase();
    if (!normalized) return defaultYes;
    return normalized === 'y' || normalized === 'yes';
  });
}

async function runSetup() {
  const rl = readline.createInterface({ input, output });

  if (configExists()) {
    const overwrite = await askYesNo(
      rl,
      'config.json already exists. Overwrite?',
      false
    );
    if (!overwrite) {
      console.log('Setup cancelled.');
      rl.close();
      return;
    }
  }

  console.log('\n=== SAVE Case Check Tool — Setup ===\n');

  const config = structuredClone(DEFAULT_CONFIG);

  config.case.verificationCaseNumber = await rl.question(
    'Verification Case Number: '
  );
  config.case.dateOfBirth.month = await rl.question('Date of birth — Month (MM): ');
  config.case.dateOfBirth.day = await rl.question('Date of birth — Day (DD): ');
  config.case.dateOfBirth.year = await rl.question('Date of birth — Year (YYYY): ');

  const interval = await rl.question('Check interval in minutes [60]: ');
  config.checkIntervalMinutes = Number(interval) || 60;

  console.log('\n--- Email (SMTP) ---');
  config.email.enabled = await askYesNo(rl, 'Enable email notifications?');

  if (config.email.enabled) {
    config.email.smtp.host = await rl.question('SMTP host (e.g. smtp.gmail.com): ');
    config.email.smtp.port = Number(
      await rl.question('SMTP port [587]: ')
    ) || 587;
    config.email.smtp.secure = await askYesNo(
      rl,
      'Use SSL/TLS (secure=true)?',
      false
    );
    config.email.smtp.user = await rl.question('SMTP username: ');
    config.email.smtp.pass = await rl.question('SMTP password / app password: ');
    config.email.from = await rl.question('From address: ');
    config.email.to = await rl.question('To address: ');
  }

  console.log('\n--- SMS (Twilio) ---');
  config.sms.enabled = await askYesNo(rl, 'Enable SMS notifications?');

  if (config.sms.enabled) {
    config.sms.twilio.accountSid = await rl.question('Twilio Account SID: ');
    config.sms.twilio.authToken = await rl.question('Twilio Auth Token: ');
    config.sms.twilio.from = await rl.question('Twilio From number: ');
    config.sms.twilio.to = await rl.question('Your phone number (+1...): ');
  }

  saveConfig(config);
  rl.close();

  console.log('\nSetup complete. config.json saved.');
  console.log('Start monitoring with: npm start\n');
}

module.exports = { runSetup };
