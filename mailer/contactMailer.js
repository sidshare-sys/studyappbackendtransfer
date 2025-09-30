const express = require("express");
const nodemailer = require("nodemailer");

const router = express.Router();

// ✅ Config variables
const SUPPORT_EMAIL = "twilightfinland@gmail.com";
const COMPANY_NAME = "Twilight Finland";
const COMPANY_PHONE = "+358 44981 5552";
const RESPONSE_DAYS = 3; // days to respond to contact inquiries

// ✅ Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: SUPPORT_EMAIL,
    pass: "zmii lkzt fher afjn", // Use Gmail App Password
  },
});

// ✅ Handle contact form submission
router.post("/contact-form", async (req, res) => {
  const { name, email, subject, message, phone } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ 
      message: "Name, email, and message are required." 
    });
  }

  try {
    // 📩 Email to support team
    await transporter.sendMail({
      from: `"${COMPANY_NAME} Contact Form" <${SUPPORT_EMAIL}>`,
      to: SUPPORT_EMAIL,
      subject: `New Contact Form Submission: ${subject || 'General Inquiry'}`,
      html: `
      <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;border:1px solid #ddd;border-radius:8px;overflow:hidden;">
        <div style="background:#0c2340;padding:15px;text-align:center;">
          <img src="cid:companylogo" alt="${COMPANY_NAME} Logo" style="max-height:60px;" />
        </div>
        <div style="padding:20px;">
          <h2 style="color:#0c2340;">New Contact Form Submission</h2>
          <div style="background:#f8f9fa;padding:15px;border-radius:5px;margin:15px 0;">
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            ${phone ? `<p><strong>Phone:</strong> ${phone}</p>` : ''}
            <p><strong>Subject:</strong> ${subject || 'General Inquiry'}</p>
          </div>
          <div style="background:#fff;border:1px solid #e9ecef;padding:15px;border-radius:5px;">
            <h4 style="color:#0c2340;margin-top:0;">Message:</h4>
            <p style="white-space:pre-wrap;line-height:1.6;">${message}</p>
          </div>
          <br/>
          <p style="color:#666;font-size:14px;">Please respond to this inquiry within <strong>${RESPONSE_DAYS} business days</strong>.</p>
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
      subject: "Thank you for contacting us - Twilight Finland",
      html: `
      <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;border:1px solid #ddd;border-radius:8px;overflow:hidden;">
        <div style="background:#0c2340;padding:15px;text-align:center;">
          <img src="cid:companylogo" alt="${COMPANY_NAME} Logo" style="max-height:60px;" />
        </div>
        <div style="padding:20px;">
          <h2 style="color:#0c2340;">Dear ${name},</h2>
          <p>Thank you for reaching out to us! We have received your message and appreciate you taking the time to contact us.</p>
          
          <div style="background:#f8f9fa;border-left:4px solid #007bff;padding:15px;margin:20px 0;">
            <h4 style="color:#007bff;margin-top:0;">Your Message Summary:</h4>
            <p><strong>Subject:</strong> ${subject || 'General Inquiry'}</p>
            <p><strong>Submitted on:</strong> ${new Date().toLocaleDateString('en-US', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}</p>
          </div>
          
          <p>Our team will review your inquiry and respond within <strong>${RESPONSE_DAYS} business days</strong>. We strive to provide helpful and timely responses to all inquiries.</p>
          
          <p>If you have urgent questions or need immediate assistance, you can call us at 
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
      success: true,
      message: "Thank you for your message! We'll get back to you soon.",
    });
  } catch (error) {
    console.error("Error sending contact form email:", error);
    res
      .status(500)
      .json({ 
        success: false,
        message: "Failed to send message. Please try again later." 
      });
  }
});

// ✅ Handle newsletter subscription
router.post("/newsletter", async (req, res) => {
  const { email, name } = req.body;

  if (!email) {
    return res.status(400).json({ 
      message: "Email is required for newsletter subscription." 
    });
  }

  try {
    // 📩 Email to support team for newsletter subscription
    await transporter.sendMail({
      from: `"${COMPANY_NAME} Newsletter" <${SUPPORT_EMAIL}>`,
      to: SUPPORT_EMAIL,
      subject: `New Newsletter Subscription`,
      html: `
      <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;border:1px solid #ddd;border-radius:8px;overflow:hidden;">
        <div style="background:#0c2340;padding:15px;text-align:center;">
          <img src="cid:companylogo" alt="${COMPANY_NAME} Logo" style="max-height:60px;" />
        </div>
        <div style="padding:20px;">
          <h2 style="color:#0c2340;">New Newsletter Subscription</h2>
          <p><strong>Email:</strong> ${email}</p>
          ${name ? `<p><strong>Name:</strong> ${name}</p>` : ''}
          <p><strong>Subscribed on:</strong> ${new Date().toLocaleDateString()}</p>
          <br/>
          <p>Please add this email to the newsletter mailing list.</p>
        </div>
        <div style="background:#f5f5f5;padding:15px;text-align:center;font-size:13px;color:#666;">
          <p>&copy; ${new Date().getFullYear()} ${COMPANY_NAME}</p>
        </div>
      </div>
      `,
      attachments: [
        {
          filename: "logo.jpg",
          path: "assets/logo/logo.jpg",
          cid: "companylogo",
        },
      ],
    });

    // 📩 Welcome email to subscriber
    await transporter.sendMail({
      from: `"${COMPANY_NAME}" <${SUPPORT_EMAIL}>`,
      to: email,
      subject: "Welcome to Twilight Finland Newsletter!",
      html: `
      <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;border:1px solid #ddd;border-radius:8px;overflow:hidden;">
        <div style="background:#0c2340;padding:15px;text-align:center;">
          <img src="cid:companylogo" alt="${COMPANY_NAME} Logo" style="max-height:60px;" />
        </div>
        <div style="padding:20px;">
          <h2 style="color:#0c2340;">Welcome to Our Newsletter!</h2>
          ${name ? `<p>Dear ${name},</p>` : '<p>Hello!</p>'}
          <p>Thank you for subscribing to the ${COMPANY_NAME} newsletter! We're excited to have you join our community.</p>
          
          <div style="background:#f8f9fa;border-left:4px solid #28a745;padding:15px;margin:20px 0;">
            <h4 style="color:#28a745;margin-top:0;">What to expect:</h4>
            <ul style="margin:0;padding-left:20px;">
              <li>Educational updates and insights</li>
              <li>New course announcements</li>
              <li>Study tips and resources</li>
              <li>Exclusive offers and promotions</li>
            </ul>
          </div>
          
          <p>You'll receive our newsletter periodically with valuable content to support your educational journey.</p>
          
          <p>If you have any questions, feel free to contact us at 
            <a href="tel:${COMPANY_PHONE}" style="color:#0c2340;text-decoration:none;font-weight:bold;">
              ${COMPANY_PHONE}
            </a>.
          </p>
          
          <br/>
          <p>Best regards,<br/><strong>${COMPANY_NAME} Team</strong></p>
        </div>
        <div style="background:#f5f5f5;padding:15px;text-align:center;font-size:13px;color:#666;">
          <p>&copy; ${new Date().getFullYear()} 
            <a href="https://twilightfinland.eu" style="color:#0c2340;text-decoration:none;">${COMPANY_NAME}</a>. 
            All Rights Reserved.
          </p>
          <p style="margin-top:10px;">
            <a href="#" style="color:#999;text-decoration:none;font-size:12px;">Unsubscribe</a>
          </p>
        </div>
      </div>
      `,
      attachments: [
        {
          filename: "logo.jpg",
          path: "assets/logo/logo.jpg",
          cid: "companylogo",
        },
      ],
    });

    res.json({
      success: true,
      message: "Successfully subscribed to newsletter!",
    });
  } catch (error) {
    console.error("Error processing newsletter subscription:", error);
    res
      .status(500)
      .json({ 
        success: false,
        message: "Failed to subscribe. Please try again later." 
      });
  }
});

module.exports = router;