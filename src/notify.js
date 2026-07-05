const nodemailer = require('nodemailer');
const twilio = require('twilio');

async function sendEmail(config, subject, body) {
  if (!config.email?.enabled) return { sent: false, reason: 'email disabled' };

  const transporter = nodemailer.createTransport({
    host: config.email.smtp.host,
    port: config.email.smtp.port,
    secure: config.email.smtp.secure,
    auth: {
      user: config.email.smtp.user,
      pass: config.email.smtp.pass,
    },
  });

  await transporter.sendMail({
    from: config.email.from,
    to: config.email.to,
    subject,
    text: body,
  });

  return { sent: true };
}

async function sendSms(config, body) {
  if (!config.sms?.enabled) return { sent: false, reason: 'sms disabled' };

  const client = twilio(
    config.sms.twilio.accountSid,
    config.sms.twilio.authToken
  );

  await client.messages.create({
    from: config.sms.twilio.from,
    to: config.sms.twilio.to,
    body,
  });

  return { sent: true };
}

async function notifyStatusChange(config, { status, caseNumber }) {
  const subject = `SAVE Case Update: ${status}`;
  const body = [
    'Your USCIS SAVE case status has changed.',
    '',
    `Status: ${status}`,
    `Verification Case Number: ${caseNumber}`,
    `Checked at: ${new Date().toLocaleString()}`,
    '',
    'This is an automated message from SAVE Check Tool.',
  ].join('\n');

  const results = {};

  try {
    results.email = await sendEmail(config, subject, body);
  } catch (error) {
    results.email = { sent: false, error: error.message };
  }

  try {
    results.sms = await sendSms(config, `${subject} — Case ${caseNumber}`);
  } catch (error) {
    results.sms = { sent: false, error: error.message };
  }

  return results;
}

module.exports = {
  notifyStatusChange,
  sendEmail,
  sendSms,
};
