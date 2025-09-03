const express = require("express");
const nodemailer = require("nodemailer");

const router = express.Router();

// ✅ Config variables
const SUPPORT_EMAIL = "customstudy001@gmail.com";
const COMPANY_NAME = "Twilight Finland";
const COMPANY_PHONE = "+358 44981 5552";
const RESPONSE_DAYS = 7; // days to respond

// ✅ Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: SUPPORT_EMAIL,
    pass: "zgbl qlit hdox vhxu", // Use Gmail App Password
  },
});

// ✅ Handle deletion request
router.post("/delete-request", async (req, res) => {
  const { name, email, reason } = req.body;

  if (!name || !email) {
    return res.status(400).json({ message: "Name and email are required." });
  }

  try {
    // 📩 Email to support team
    await transporter.sendMail({
      from: `"${COMPANY_NAME} Support" <${SUPPORT_EMAIL}>`,
      to: SUPPORT_EMAIL,
      subject: `Account Deletion Request from ${name}`,
      html: `
      <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;border:1px solid #ddd;border-radius:8px;overflow:hidden;">
        <div style="background:#0c2340;padding:15px;text-align:center;">
          <img src="cid:companylogo" alt="${COMPANY_NAME} Logo" style="max-height:60px;" />
        </div>
        <div style="padding:20px;">
          <h2 style="color:#0c2340;">New Account Deletion Request</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Reason:</strong> ${reason || "Not provided"}</p>
          <br/>
          <p>Please review this request and delete the account within <strong>${RESPONSE_DAYS} days</strong>.</p>
        </div>
        <div style="background:#f5f5f5;padding:15px;text-align:center;font-size:13px;color:#666;">
          <p>&copy; ${new Date().getFullYear()} ${COMPANY_NAME}</p>
        </div>
      </div>
      `,
      attachments: [
        {
          filename: "logo.jpg",
          path: "assets/logo/logo.jpg", // local path
          cid: "companylogo", // must match the cid in img src
        },
      ],
    });

    // 📩 Confirmation mail to client
    await transporter.sendMail({
      from: `"${COMPANY_NAME} Support" <${SUPPORT_EMAIL}>`,
      to: email,
      subject: "Your Account Deletion Request Received",
      html: `
      <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;border:1px solid #ddd;border-radius:8px;overflow:hidden;">
        <div style="background:#0c2340;padding:15px;text-align:center;">
          <img src="cid:companylogo" alt="${COMPANY_NAME} Logo" style="max-height:60px;" />
        </div>
        <div style="padding:20px;">
          <h2 style="color:#0c2340;">Dear ${name},</h2>
          <p>We have received your account deletion request.</p>
          <p>Our team will review it and respond within <strong>${RESPONSE_DAYS} business days</strong>.</p>
          <p>If you have urgent queries, you can call us at 
            <a href="tel:${COMPANY_PHONE}" style="color:#0c2340;text-decoration:none;font-weight:bold;">
              ${COMPANY_PHONE}
            </a>.
          </p>
          <br/>
          <p>Best regards,<br/><strong>${COMPANY_NAME} Support Team</strong></p>
        </div>
        <div style="background:#f5f5f5;padding:15px;text-align:center;font-size:13px;color:#666;">
          <p>&copy; ${new Date().getFullYear()} 
            <a href="https://twilightfinland.eu" style="color:#0c2340;text-decoration:none;">${COMPANY_NAME}</a>. 
            All Rights Reserved.
          </p>
        </div>
      </div>
      `,
      attachments: [
        {
          filename: "logo.jpg",
          path: "assets/logo/logo.jpg", // local path
          cid: "companylogo", // same cid as in <img src="cid:companylogo">
        },
      ],
    });

    res.json({
      message: "Your deletion request has been submitted successfully.",
    });
  } catch (error) {
    console.error("Error sending mail:", error);
    res
      .status(500)
      .json({ message: "Failed to submit request. Please try again." });
  }
});

module.exports = router;
