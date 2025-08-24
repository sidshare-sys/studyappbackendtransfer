
const nodemailer = require("nodemailer");
const twilio = require("twilio");

async function sendEmailOtp(email, otp) {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Your Verification Code",
    text: `Your email OTP is ${otp}`,
  });
}

async function sendSmsOtp(mobile, otp) {
  const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);

  await client.messages.create({
    body: `Your mobile OTP is ${otp}`,
    from: process.env.TWILIO_PHONE,
    to: mobile,
  });
}

module.exports = { sendEmailOtp, sendSmsOtp };
