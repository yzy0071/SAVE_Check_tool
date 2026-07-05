const { chromium } = require('playwright');

const CASE_CHECK_URL =
  'https://save.uscis.gov/save/app/client/ui/case-check';

const STATUS_PATTERNS = [
  /return\s+to\s+agency/i,
  /pending/i,
  /closed/i,
  /verified/i,
  /not\s+found/i,
  /no\s+record/i,
  /in\s+progress/i,
];

function normalizeStatus(text) {
  return text.trim().replace(/\s+/g, ' ');
}

function extractStatus(pageText) {
  const lines = pageText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (/^status$/i.test(line) && lines[i + 1]) {
      return normalizeStatus(lines[i + 1]);
    }
    const inline = line.match(/^status[:\s]+(.+)$/i);
    if (inline) return normalizeStatus(inline[1]);
  }

  for (const pattern of STATUS_PATTERNS) {
    const match = pageText.match(pattern);
    if (match) return normalizeStatus(match[0]);
  }

  return null;
}

function matchesTargetStatus(status, targets) {
  if (!status) return false;
  const lower = status.toLowerCase();
  return targets.some((target) => lower.includes(String(target).toLowerCase()));
}

async function checkCaseStatus(config, { headless = true } = {}) {
  const { case: caseConfig } = config;
  const browser = await chromium.launch({ headless });
  const page = await browser.newPage();

  try {
    await page.goto(CASE_CHECK_URL, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    const agreeButton = page.getByRole('button', {
      name: /agree to the privacy agreement/i,
    });
    if (await agreeButton.isVisible({ timeout: 10000 }).catch(() => false)) {
      await agreeButton.click();
    }

    await page
      .getByRole('combobox', {
        name: /select identification type/i,
      })
      .selectOption(caseConfig.identificationType);

    await page
      .getByRole('textbox', { name: 'Verification Case Number' })
      .fill(caseConfig.verificationCaseNumber);

    const { month, day, year } = caseConfig.dateOfBirth;
    await page.getByRole('textbox', { name: 'Month' }).fill(month);
    await page.getByRole('textbox', { name: 'Day' }).fill(day);
    await page.getByRole('textbox', { name: 'Year' }).fill(year);

    await page
      .getByRole('button', { name: /submit your case search request/i })
      .click();

    await page.waitForLoadState('networkidle', { timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(2000);

    const mainText = await page.locator('main, [role="main"], body').first().innerText();
    const status = extractStatus(mainText);

    if (!status) {
      throw new Error(
        'Could not parse case status from the result page. The site layout may have changed.'
      );
    }

    return {
      status,
      checkedAt: new Date().toISOString(),
      rawPreview: mainText.slice(0, 500),
    };
  } finally {
    await browser.close();
  }
}

module.exports = {
  checkCaseStatus,
  extractStatus,
  matchesTargetStatus,
};
