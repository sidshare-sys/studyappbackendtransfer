const express = require("express");
const nodemailer = require("nodemailer");

const router = express.Router();

// ✅ Config variables
const SUPPORT_EMAIL = "info@twilightfinland.eu";
const SUPPORT_EMAIL_SENDER = "customstudy001@gmail.com"; 
const COMPANY_NAME = "Twilight Finland";
const COMPANY_PHONE = "+358 465 728996";
const COMPANY_WEBSITE = "https://twilightfinland.eu/";

// ✅ Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: SUPPORT_EMAIL_SENDER,
    pass: "zgbl qlit hdox vhxu", // Use environment variable for security
  },
});

// ✅ Handle Global IQ Science Quest welcome email
router.post("/welcome", async (req, res) => {
  const { email, studentName } = req.body;

  if (!email) {
    return res.status(400).json({ 
      message: "Email is required." 
    });
  }

  try {
    // 📩 Welcome email to student
    await transporter.sendMail({
      from: `"${COMPANY_NAME}" <${SUPPORT_EMAIL_SENDER}>`,
      to: email,
      subject: "Welcome to Global IQ – Science Quest! Your Journey Begins Now ✨",
      attachments: [
        {
          filename: "logo.jpg",
          path: "assets/logo/logo.jpg", // local path
          cid: "companylogo", // must match the cid in img src
        },
      ],
      html: `
      <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;line-height:1.6;color:#374151;background:#f9fafb;">
        <!-- Header -->
        <div style="background:#0b2d6e;padding:20px;text-align:center;">
          <div style="color:#fff;font-size:24px;font-weight:bold;">TWILIGHT FINLAND</div>
        </div>
        
        <!-- Main Content -->
        <div style="padding:30px 20px;background:#fff;">
          <h2 style="color:#0b2d6e;margin-bottom:20px;font-size:22px;">Dear ${studentName || 'Student'},</h2>
          
          <p style="margin-bottom:15px;color:#374151;">Are you ready to begin an exciting global journey of knowledge and discovery? ✨</p>
          
          <p style="margin-bottom:15px;color:#374151;">Your participation in the <strong style="color:#0b2d6e;">Global IQ – Science Quest</strong> marks the start of something truly special. This is not just an exam – it is your opportunity to think beyond classrooms, explore the world of science, and prove your global potential.</p>
          
          <!-- What's Next Section -->
          <div style="background:#f9fafb;padding:20px;border-radius:8px;margin:20px 0;border-left:4px solid #f59e0b;">
            <h3 style="color:#0b2d6e;margin-top:0;font-size:18px;">What's Next?</h3>
            <p style="margin-bottom:10px;color:#374151;">In the next email, you will receive:</p>
            <ul style="margin-left:12px;color:#374151;">
              <li><strong style="color:#0b2d6e;">The Index of your Learning Material</strong></li>
              <li><strong style="color:#0b2d6e;">Topic 1</strong> – so you can begin your preparation right away</li>
            </ul>
          </div>
          
          <p style="margin-bottom:15px;color:#374151;">Please make sure to study <strong style="color:#0b2d6e;">Topic 1</strong> carefully. Once you complete it, you will receive the full learning material in your inbox. Step by step, your preparation will become stronger and more exciting.</p>
          
          <p style="margin-bottom:15px;color:#374151;">Very soon, we will also share your <strong style="color:#0b2d6e;">website login link</strong>, where you will get access to more resources, tests, and practice questions designed just for you.</p>
          
          <p style="margin-bottom:15px;color:#374151;">This is the first step of your <strong style="color:#0b2d6e;">Global Olympiad journey</strong>. Every page you read and every concept you learn will take you closer to becoming an achiever with an international mindset.</p>
          
          <p style="margin-bottom:15px;color:#374151;">And remember – if at any point you need help or guidance, simply write to us at <a href="mailto:${SUPPORT_EMAIL}" style="color:#3ba9f4;text-decoration:none;">${SUPPORT_EMAIL}</a>. Our team is always ready to support you.</p>
          
          <!-- Motivational Section -->
          <div style="background:linear-gradient(135deg, #3ba9f4, #0b2d6e);padding:20px;border-radius:8px;margin:25px 0;text-align:center;">
            <p style="margin:0;font-size:18px;color:#fff;"><strong>Stay motivated, stay curious, and most importantly – believe in yourself.</strong></p>
            <p style="margin:10px 0 0 0;color:#fff;">Because your global journey has already begun! 🌟</p>
          </div>
        </div>
        
        <!-- Signature Section -->
        <div style="background:#f9fafb;padding:25px 20px;border-top:3px solid #f59e0b;">
          <div style="text-align:left;">
            <p style="margin:0 0 5px 0;color:#0b2d6e;font-size:12px;">Best regards,</p>
            <p style="margin:0 0 20px 0;color:#0b2d6e;font-size:12px;font-weight:bold;">TEAM TWILIGHT FINLAND</p>
            
            <div style="color:#374151;font-size:14px;line-height:1.6;">
              <p style="margin:2px 0;">📧 <a href="mailto:${SUPPORT_EMAIL}" style="color:#3ba9f4;text-decoration:none;">${SUPPORT_EMAIL}</a></p>
              <p style="margin:2px 0;">📞 <a href="tel:${COMPANY_PHONE}" style="color:#3ba9f4;text-decoration:none;">${COMPANY_PHONE}</a></p>
              <p style="margin:2px 0;">🌐 <a href="${COMPANY_WEBSITE}" style="color:#3ba9f4;text-decoration:none;">${COMPANY_WEBSITE}</a></p>
            </div>
            
            <div style="margin-top:15px;">
              <img src="cid:companylogo" alt="Twilight Finland Logo" style="max-width:150px;height:auto;border-radius:5px;" />
            </div>
          </div>
        </div>
        
        <!-- Footer -->
        <div style="background:#0b2d6e;color:#fff;padding:15px;text-align:center;font-size:12px;">
          <p style="margin:0;">&copy; ${new Date().getFullYear()} ${COMPANY_NAME}. All rights reserved.</p>
        </div>
      </div>
      
      <!-- Responsive Styles -->
      <style>
        @media only screen and (max-width: 600px) {
          .email-container {
            width: 100% !important;
            max-width: 100% !important;
          }
          .content-padding {
            padding: 20px 15px !important;
          }
          .header-text {
            font-size: 20px !important;
          }
          .main-heading {
            font-size: 20px !important;
          }
        }
      </style>
      `,
    });

    res.status(200).json({ 
      message: "Global IQ Science Quest welcome email sent successfully!" 
    });

  } catch (error) {
    console.error("Error sending Global IQ welcome email:", error);
    res.status(500).json({ 
      message: "Failed to send welcome email. Please try again later." 
    });
  }
});


module.exports = router;