const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(ROOT, 'config.json');
const STATE_PATH = path.join(ROOT, '.state.json');

const DEFAULT_CONFIG = {
  case: {
    identificationType: 'caseNumber',
    verificationCaseNumber: '',
    dateOfBirth: { month: '', day: '', year: '' },
  },
  checkIntervalMinutes: 60,
  notifyOnStatus: ['return to agency'],
  email: {
    enabled: false,
    smtp: { host: '', port: 587, secure: false, user: '', pass: '' },
    from: '',
    to: '',
  },
  sms: {
    enabled: false,
    twilio: { accountSid: '', authToken: '', from: '', to: '' },
  },
};

function loadJson(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function saveJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function loadConfig() {
  const config = loadJson(CONFIG_PATH, null);
  if (!config) {
    throw new Error(
      'config.json not found. Run: npm run setup'
    );
  }
  return config;
}

function saveConfig(config) {
  saveJson(CONFIG_PATH, config);
}

function loadState() {
  return loadJson(STATE_PATH, {
    lastStatus: null,
    lastCheckedAt: null,
    notifiedAt: null,
  });
}

function saveState(state) {
  saveJson(STATE_PATH, state);
}

function configExists() {
  return fs.existsSync(CONFIG_PATH);
}

module.exports = {
  CONFIG_PATH,
  STATE_PATH,
  DEFAULT_CONFIG,
  loadConfig,
  saveConfig,
  loadState,
  saveState,
  configExists,
};
