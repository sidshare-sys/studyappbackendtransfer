const nodemailer = require("nodemailer");
const twilio = require("twilio");


function getOtpMessage(flow, otp) {
  switch (flow) {
    case "register":
      return `Welcome! Your registration OTP is ${otp}. Please use this code to verify your account.`;
    case "forgotPassword":
      return `We received a request to reset your password. Use this OTP: ${otp}. If you didn’t request this, ignore this message.`;
    case "login":
      return `For extra security, please use this OTP to complete your login: ${otp}`;
    case "verifyEmail":
      return `Please verify your email address. Your OTP code is: ${otp}`;
    default:
      return `Your OTP code is ${otp}`;
  }
}


async function sendEmailOtp(email, otp, flow = "default") {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });

  const message = getOtpMessage(flow, otp);

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Your Verification Code",
    text: message,
  });
}

async function sendSmsOtp(mobile, otp, flow = "default") {
  const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);
  const message = getOtpMessage(flow, otp);

  await client.messages.create({
    body: message,
    from: process.env.TWILIO_PHONE,
    to: mobile,
  });
}

module.exports = { sendEmailOtp, sendSmsOtp };
