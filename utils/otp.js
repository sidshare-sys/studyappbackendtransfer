const nodemailer = require("nodemailer");
const twilio = require("twilio");

function getOtpMessage(flow, otp) {
  switch (flow) {
    case "register":
      return `Welcome! Your registration OTP is <b>${otp}</b>. Please use this code to verify your account.`;
    case "forgotPassword":
      return `We received a request to reset your password. Use this OTP: <b>${otp}</b>. If you didn't request this, ignore this message.`;
    case "login":
      return `For extra security, please use this OTP to complete your login: <b>${otp}</b>`;
    case "verifyEmail":
      return `Please verify your email address. Your OTP code is: <b>${otp}</b>`;
    default:
      return `Your OTP code is <b>${otp}</b>`;
  }
}

async function sendEmailOtp(email, otp, flow = "default") {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });

  const message = getOtpMessage(flow, otp);

  await transporter.sendMail({
    from: `"Twilight Finland" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Your Verification Code - Twilight Finland",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; border-radius: 8px; padding: 20px; background: #ffffff;">
        <div style="text-align: center; margin-bottom: 20px;">
          <img src="cid:companylogo" alt="Twilight Finland Logo" style="max-width: 150px; margin-bottom: 10px;" />
          <h2 style="margin: 0; color: #2c3e50;">TWILIGHT FINLAND</h2>
        </div>

        <div style="padding: 15px; background: #f9f9f9; border-radius: 6px; font-size: 16px; color: #333;">
          ${message}
        </div>

        <p style="margin-top: 20px; font-size: 13px; color: #999; text-align: center;">
          This email was sent by <a href="https://twilightfinland.eu" style="color: #2c3e50; text-decoration: none;">twilightfinland.eu</a>
        </p>
      </div>
    `,
    attachments: [
      {
        filename: "logo.jpg",
        path: "assets/logo/logo.jpg", // local path in your backend project
        cid: "companylogo", // same cid as in <img>
      },
    ],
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
