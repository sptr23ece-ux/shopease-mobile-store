const nodemailer = require('nodemailer');

function getTransport() {
  const { EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS } = process.env;

  if (!EMAIL_HOST || !EMAIL_USER || !EMAIL_PASS) {
    return null;
  }

  return nodemailer.createTransport({
    host: EMAIL_HOST,
    port: Number(EMAIL_PORT || 587),
    secure: Number(EMAIL_PORT) === 465,
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_PASS
    }
  });
}

async function sendMail({ to, subject, html, text }) {
  const transport = getTransport();

  if (!transport) {
    console.log('[email:stub]', { to, subject, text: text || html });
    return { mocked: true };
  }

  return transport.sendMail({
    from: process.env.EMAIL_FROM || 'Mobile Store <no-reply@mobilestore.local>',
    to,
    subject,
    html,
    text
  });
}

module.exports = {
  sendMail
};