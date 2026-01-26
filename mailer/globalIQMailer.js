const express = require("express");
const nodemailer = require("nodemailer");
const path = require("path");
const fs = require("fs");
const { User, StudentEmailStatus, StudentExam, Exam } = require("../graphql/models");

const router = express.Router();

// ✅ Config variables
const SUPPORT_EMAIL = "info@twilightfinland.eu";
const SUPPORT_EMAIL_SENDER = "twilightfinland@gmail.com"; 
const COMPANY_NAME = "Twilight Finland";
const COMPANY_PHONE = "+358 44981 5552";
const COMPANY_WEBSITE = "https://twilightfinland.eu/";

// ✅ Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER || SUPPORT_EMAIL_SENDER,
    pass: process.env.EMAIL_PASS, // Use environment variable for security
  },
});

// ✅ Email tracking helper functions
const trackEmailSent = async (userId, email, emailType, subject, metadata = null) => {
  try {
    // Mark email as sent in the new tracking system
    await StudentEmailStatus.markEmailAsSent(userId, emailType);
    console.log(`✅ Email tracking: ${emailType} email marked as sent for user ${userId}`);
  } catch (error) {
    console.error('Error tracking email:', error);
  }
};

const trackEmailFailed = async (userId, email, emailType, subject, errorMessage, metadata = null) => {
  try {
    console.log(`❌ Email tracking: ${emailType} email failed for user ${userId} - ${errorMessage}`);
    // Note: We don't mark failed emails as sent in the tracking system
  } catch (error) {
    console.error('Error tracking failed email:', error);
  }
};

const hasUserReceivedEmail = async (userId, emailType) => {
  try {
    return await StudentEmailStatus.hasEmailBeenSent(userId, emailType);
  } catch (error) {
    console.error('Error checking email history:', error);
    return false;
  }
};

const findUserByEmail = async (email) => {
  try {
    return await User.findOne({ where: { email } });
  } catch (error) {
    console.error('Error finding user by email:', error);
    return null;
  }
};

// ✅ Handle CORS preflight requests for bulk endpoints
router.options("/bulk-welcome", (req, res) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.sendStatus(200);
});

router.options("/bulk-material", (req, res) => {
  res.sendStatus(200);
});

router.options("/bulk-applink", (req, res) => {
  res.sendStatus(200);
});

router.options("/bulk-schedule", (req, res) => {
  res.sendStatus(200);
});

// New: Handle CORS preflight request for bulk apology
router.options("/bulk-apology", (req, res) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.sendStatus(200);
});

// New: Handle CORS preflight request for bulk Round 1 failed email
router.options("/bulk-round1-failed", (req, res) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.sendStatus(200);
});

// CORS for Round 2 Selected bulk endpoint
router.options("/bulk-round2-selected", (req, res) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.sendStatus(200);
});

// CORS for Stage 3 Instructions bulk endpoint
router.options("/bulk-stage3-instructions", (req, res) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.sendStatus(200);
});

// CORS for Happy New Year bulk endpoint
router.options("/bulk-happy-new-year", (req, res) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.sendStatus(200);
});

// CORS for Republic Day bulk endpoint
router.options("/bulk-republic-day", (req, res) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.sendStatus(200);
});

// ✅ Handle Global IQ Science Quest welcome email
router.post("/welcome", async (req, res) => {
  const { email, studentName, allowDuplicate = false } = req.body;

  if (!email) {
    return res.status(400).json({ 
      message: "Email is required." 
    });
  }

  let user = null;
  
  try {
    // Find user by email
    user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ 
        message: "User not found with this email address." 
      });
    }

    // Check if user already received welcome email (unless duplicates are allowed)
    if (!allowDuplicate) {
      const alreadyReceived = await hasUserReceivedEmail(user.id, 'welcome');
      if (alreadyReceived) {
        return res.status(409).json({ 
          message: "Welcome email has already been sent to this user.",
          suggestion: "Set allowDuplicate=true in request body to send anyway."
        });
      }
    }

    const emailSubject = "Welcome to Global IQ – Science Quest! Your Journey Begins Now ✨";

    // 📩 Welcome email to student
    await transporter.sendMail({
      from: `"${COMPANY_NAME}" <${SUPPORT_EMAIL_SENDER}>`,
      to: email,
      subject: emailSubject,
      attachments: [
        {
          filename: "logo.jpg",
          path: "assets/logo/logo.jpg", // local path
          cid: "companylogo", // must match the cid in img src
        },
        {
          filename: "TwilightXAppExamGuide.pdf",
          path: path.join(__dirname, "../assets/logo/TwilightXAppExamGuide.pdf"),
          contentType: "application/pdf",
          contentDisposition: "attachment",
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

    // Track successful email send
    await trackEmailSent(user.id, email, 'welcome', emailSubject, {
      studentName: studentName || user.fullname,
      allowDuplicate
    });

    res.status(200).json({ 
      message: "Global IQ Science Quest welcome email sent successfully!",
      user: {
        id: user.id,
        name: user.fullname,
        email: user.email
      }
    });

  } catch (error) {
    console.error("Error sending Global IQ welcome email:", error);
    
    // Track failed email send if user was found
    if (user) {
      await trackEmailFailed(user.id, email, 'welcome', emailSubject || 'Welcome Email', error.message, {
        studentName: studentName || user.fullname,
        allowDuplicate
      });
    }
    
    res.status(500).json({ 
      message: "Failed to send welcome email. Please try again later." 
    });
  }
});

// ✅ Handle study material download notification with app link
router.post("/applink", async (req, res) => {
  const { email, studentName, appDownloadLink = "https://play.google.com/store/apps/details?id=com.twilightx", allowDuplicate = false } = req.body;

  if (!email) {
    return res.status(400).json({ 
      message: "Email is required." 
    });
  }

  let user = null;
  
  try {
    // Find user by email
    user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ 
        message: "User not found with this email address." 
      });
    }

    // Check if user already received app link email (unless duplicates are allowed)
    if (!allowDuplicate) {
      const alreadyReceived = await hasUserReceivedEmail(user.id, 'applink');
      if (alreadyReceived) {
        return res.status(409).json({ 
          message: "App link email has already been sent to this user.",
          suggestion: "Set allowDuplicate=true in request body to send anyway."
        });
      }
    }

    const emailSubject = "🌟 How's Your Preparation Going? Download Your Study Material Now!";

    // 📩 Study material download email to student
    await transporter.sendMail({
      from: `"${COMPANY_NAME}" <${SUPPORT_EMAIL_SENDER}>`,
      to: email,
      subject: emailSubject,
      attachments: [
        {
          filename: "logo.jpg",
          path: "assets/logo/logo.jpg", // local path
          cid: "companylogo", // must match the cid in img src
        },
        {
          filename: "TwilightXAppExamGuide.pdf",
          path: path.join(__dirname, "../assets/logo/TwilightXAppExamGuide.pdf"),
          contentType: "application/pdf",
          contentDisposition: "attachment",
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
          <h2 style="color:#0b2d6e;margin-bottom:20px;font-size:22px;">Dear ${studentName || user.fullname || 'Student'},</h2>
          
          <p style="margin-bottom:15px;color:#374151;">Hope your preparation for the <strong style="color:#0b2d6e;">Global Science Quest</strong> is going well! 🌍</p>
          
          <p style="margin-bottom:15px;color:#374151;">All your <strong style="color:#0b2d6e;">study materials</strong> are now available on the <strong style="color:#0b2d6e;">TwilightX App</strong>.</p>
          
          <!-- App Download Section -->
          <div style="background:#f9fafb;padding:25px;border-radius:8px;margin:25px 0;border-left:4px solid #f59e0b;text-align:center;">
            <h3 style="color:#0b2d6e;margin-top:0;font-size:18px;">👉 Download the app on your Android phone:</h3>
            <div style="margin:20px 0;">
              <a href="${appDownloadLink}" style="display:inline-block;background:linear-gradient(135deg, #3ba9f4, #0b2d6e);color:#fff;padding:15px 30px;text-decoration:none;border-radius:8px;font-weight:bold;font-size:16px;box-shadow:0 4px 8px rgba(0,0,0,0.1);">
                📱 Download TwilightX App
              </a>
            </div>
            <p style="margin:10px 0 0 0;color:#374151;font-size:14px;">Click the button above to download from Google Play Store</p>
          </div>
          
          <p style="margin-bottom:15px;color:#374151;">Once downloaded, <strong style="color:#0b2d6e;">login using your registered ID and password</strong> to access your materials and start preparing anytime, anywhere! 📚✨</p>
          
          <!-- Features Section -->
          <div style="background:linear-gradient(135deg, #f9fafb, #e5f3ff);padding:20px;border-radius:8px;margin:20px 0;">
            <h3 style="color:#0b2d6e;margin-top:0;font-size:18px;">What's Available in the App:</h3>
            <ul style="margin-left:12px;color:#374151;">
              <li><strong style="color:#0b2d6e;">Complete Study Materials</strong> - All topics and chapters</li>
              <li><strong style="color:#0b2d6e;">Offline Access</strong> - Study without internet</li>
            </ul>
          </div>
          
          <p style="margin-bottom:15px;color:#374151;">Stay motivated and keep learning every day — <strong style="color:#0b2d6e;">success is waiting for you!</strong></p>
          
          <p style="margin-bottom:15px;color:#374151;">If you face any issues with the app or need help, simply write to us at <a href="mailto:${SUPPORT_EMAIL}" style="color:#3ba9f4;text-decoration:none;">${SUPPORT_EMAIL}</a>. Our team is always ready to support you.</p>
          
          <!-- Motivational Section -->
          <div style="background:linear-gradient(135deg, #3ba9f4, #0b2d6e);padding:20px;border-radius:8px;margin:25px 0;text-align:center;">
            <p style="margin:0;font-size:18px;color:#fff;"><strong>Your preparation journey continues!</strong></p>
            <p style="margin:10px 0 0 0;color:#fff;">Download now and take your learning to the next level! 🚀</p>
          </div>
        </div>
        
        <!-- Signature Section -->
        <div style="background:#f9fafb;padding:25px 20px;border-top:3px solid #f59e0b;">
          <div style="text-align:left;">
            <p style="margin:0 0 5px 0;color:#0b2d6e;font-size:12px;">Warm regards,</p>
            <p style="margin:0 0 5px 0;color:#0b2d6e;font-size:12px;font-weight:bold;">TEAM TWILIGHT FINLAND</p>
            <p style="margin:0 0 20px 0;color:#0b2d6e;font-size:12px;font-style:italic;">Global Science Quest</p>
            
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
          .download-button {
            padding: 12px 20px !important;
            font-size: 14px !important;
          }
        }
      </style>
      `,
    });

    // Track successful email send
    await trackEmailSent(user.id, email, 'applink', emailSubject, {
      studentName: studentName || user.fullname,
      appDownloadLink,
      allowDuplicate
    });

    res.status(200).json({ 
      message: "Study material app link email sent successfully!",
      user: {
        id: user.id,
        name: user.fullname,
        email: user.email
      },
      appDownloadLink
    });

  } catch (error) {
    console.error("Error sending app link email:", error);
    
    // Track failed email send if user was found
    if (user) {
      await trackEmailFailed(user.id, email, 'applink', emailSubject || 'App Link Email', error.message, {
        studentName: studentName || user.fullname,
        appDownloadLink,
        allowDuplicate
      });
    }
    
    res.status(500).json({ 
      message: "Failed to send app link email. Please try again later." 
    });
  }
});

// ✅ Handle Global IQ Science Quest test schedule notification
router.post("/schedule", async (req, res) => {
  const { email, studentName, allowDuplicate = false } = req.body;

  if (!email) {
    return res.status(400).json({ 
      message: "Email is required." 
    });
  }

  let user = null;
  
  try {
    // Find user by email
    user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ 
        message: "User not found with this email address." 
      });
    }

    // Check if user already received schedule email (unless duplicates are allowed)
    if (!allowDuplicate) {
      const alreadyReceived = await hasUserReceivedEmail(user.id, 'schedule');
      if (alreadyReceived) {
        return res.status(409).json({ 
          message: "Test schedule email has already been sent to this user.",
          suggestion: "Set allowDuplicate=true in request body to send anyway."
        });
      }
    }

    const emailSubject = "🎯 Global Science Quest Test Schedule - Your Olympiad Journey Awaits!";

    // 📩 Test schedule email to student
    await transporter.sendMail({
      from: `"${COMPANY_NAME}" <${SUPPORT_EMAIL_SENDER}>`,
      to: email,
      subject: emailSubject,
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
          <div style="color:#f59e0b;font-size:16px;margin-top:5px;">Global IQ Olympiad Team! 🏆</div>
        </div>
        
        <!-- Main Content -->
        <div style="padding:30px 20px;background:#fff;">
          <h2 style="color:#0b2d6e;margin-bottom:20px;font-size:22px;">Dear ${studentName || user.fullname || 'Student'},</h2>
          
          <p style="margin-bottom:15px;color:#374151;">Greetings from <strong style="color:#0b2d6e;">Twilight Finland - Global IQ Olympiad Team!</strong> 🏆</p>
          
          <p style="margin-bottom:15px;color:#374151;">We are glad to inform you about the upcoming <strong style="color:#0b2d6e;">Global Science Quest test schedule</strong>. Please read the details carefully and follow the timings strictly:</p>
          
          <!-- Test Schedule Section -->
          <div style="background:#f9fafb;padding:25px;border-radius:8px;margin:25px 0;border-left:4px solid #f59e0b;">
            
            <!-- Mock Test 1 -->
            <div style="margin-bottom:25px;padding:20px;background:#fff;border-radius:8px;border:2px solid #3ba9f4;">
              <h3 style="color:#0b2d6e;margin:0 0 15px 0;font-size:18px;">🧠 Mock Test 1</h3>
              <div style="color:#374151;line-height:1.8;">
                <p style="margin:5px 0;"><strong>Date:</strong> 5th November 2025</p>
                <p style="margin:5px 0;"><strong>Mode:</strong> Online</p>
                <p style="margin:5px 0;"><strong>Timing:</strong> Students can attempt the mock test anytime between <strong style="color:#0b2d6e;">10:00 am to 5:00 pm IST</strong></p>
                <p style="margin:5px 0;"><strong>Duration:</strong> 1 hr 30 min</p>
              </div>
            </div>
            
            <!-- Mock Test 2 -->
            <div style="margin-bottom:25px;padding:20px;background:#fff;border-radius:8px;border:2px solid #f59e0b;">
              <h3 style="color:#0b2d6e;margin:0 0 15px 0;font-size:18px;">🧪 Mock Test 2</h3>
              <div style="color:#374151;line-height:1.8;">
                <p style="margin:5px 0;"><strong>Date:</strong> 7th November 2025</p>
                <p style="margin:5px 0;"><strong>Mode:</strong> Online</p>
                <p style="margin:5px 0;"><strong>Exam Start Time:</strong> 11:00 AM IST</p>
                <p style="margin:5px 0;"><strong>Login Time:</strong> Please log in by <strong style="color:#0b2d6e;">10:55 AM IST</strong> to the exam portal</p>
              </div>
            </div>
            
            <!-- Final Exam -->
            <div style="padding:20px;background:#fff;border-radius:8px;border:2px solid #10b981;">
              <h3 style="color:#0b2d6e;margin:0 0 15px 0;font-size:18px;">🏆 Final Exam</h3>
              <div style="color:#374151;line-height:1.8;">
                <p style="margin:5px 0;"><strong>Date:</strong> 9th November 2025</p>
                <p style="margin:5px 0;"><strong>Mode:</strong></p>
                <ul style="margin:10px 0 10px 20px;color:#374151;">
                  <li><strong style="color:#0b2d6e;">Online Candidates:</strong> Exam starts at <strong>11:00 AM IST</strong>. Students must log in by <strong style="color:#0b2d6e;">10:55 am (IST)</strong>.</li>
                  <li><strong style="color:#0b2d6e;">Offline Candidates:</strong> Report to your respective school at <strong>10:30 am</strong>. The exam will be conducted from <strong style="color:#0b2d6e;">11:00 AM (IST)</strong>.</li>
                </ul>
              </div>
            </div>
          </div>
          
          <!-- Important Note -->
          <div style="background:#fef3c7;padding:20px;border-radius:8px;margin:20px 0;border-left:4px solid #f59e0b;">
            <h3 style="color:#92400e;margin-top:0;font-size:16px;">⚠️ Note: No extra time or second chance will be given to attempt the exam. Please ensure you are ready and logged in on time.</h3>
          </div>
          
          <p style="margin-bottom:15px;color:#374151;">We wish you all the best for your preparation and upcoming exams!</p>
          
          <p style="margin-bottom:15px;color:#374151;">For any support, contact your school coordinator or reach us through the E-Mail: <a href="mailto:${SUPPORT_EMAIL}" style="color:#3ba9f4;text-decoration:none;">${SUPPORT_EMAIL}</a></p>
          
          <!-- Motivational Section -->
          <div style="background:linear-gradient(135deg, #3ba9f4, #0b2d6e);padding:20px;border-radius:8px;margin:25px 0;text-align:center;">
            <p style="margin:0;font-size:18px;color:#fff;"><strong>Your Global Olympiad journey is about to begin!</strong></p>
            <p style="margin:10px 0 0 0;color:#fff;">Stay prepared, stay confident! 🌟</p>
          </div>
        </div>
        
        <!-- Signature Section -->
        <div style="background:#f9fafb;padding:25px 20px;border-top:3px solid #f59e0b;">
          <div style="text-align:left;">
            <p style="margin:0 0 5px 0;color:#0b2d6e;font-size:12px;">Warm regards,</p>
            <p style="margin:0 0 20px 0;color:#0b2d6e;font-size:12px;font-weight:bold;">Team Twilight Finland</p>
            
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

    // Track successful email send
    await trackEmailSent(user.id, email, 'schedule', emailSubject, {
      studentName: studentName || user.fullname,
      allowDuplicate
    });

    res.status(200).json({ 
      message: "Global Science Quest test schedule email sent successfully!",
      user: {
        id: user.id,
        name: user.fullname,
        email: user.email
      }
    });

  } catch (error) {
    console.error("Error sending test schedule email:", error);
    
    // Track failed email send if user was found
    if (user) {
      await trackEmailFailed(user.id, email, 'schedule', emailSubject || 'Test Schedule Email', error.message, {
        studentName: studentName || user.fullname,
        allowDuplicate
      });
    }
    
    res.status(500).json({ 
      message: "Failed to send test schedule email. Please try again later." 
    });
  }
});

// ✅ Handle apology notification (Mock Test 2 delay in Western India)
router.post("/apology", async (req, res) => {
  const { email, studentName, allowDuplicate = false } = req.body;

  if (!email) {
    return res.status(400).json({ 
      message: "Email is required." 
    });
  }

  let user = null;

  try {
    // Find user by email
    user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ 
        message: "User not found with this email address." 
      });
    }

    // Check if user already received apology email (unless duplicates are allowed)
    if (!allowDuplicate) {
      const alreadyReceived = await hasUserReceivedEmail(user.id, 'apology');
      if (alreadyReceived) {
        return res.status(409).json({ 
          message: "Apology email has already been sent to this user.",
          suggestion: "Set allowDuplicate=true in request body to send anyway."
        });
      }
    }

    const emailSubject = "Sincere Apology: Mock Test 2 delay and updated schedule";

    // 📩 Apology email
    await transporter.sendMail({
      from: `"${COMPANY_NAME}" <${SUPPORT_EMAIL_SENDER}>`,
      to: email,
      subject: emailSubject,
      attachments: [
        {
          filename: "logo.jpg",
          path: "assets/logo/logo.jpg",
          cid: "companylogo",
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
          <h2 style="color:#0b2d6e;margin-bottom:20px;font-size:22px;">Dear ${studentName || (user && user.fullname) || 'Student'},</h2>
          
          <p style="margin-bottom:15px;color:#374151;">
            We sincerely apologise that today’s <strong>Mock Test 2</strong> could not start on time due to unexpected technical issues in the Western region of India (Maharashtra, Gujarat, and Rajasthan).
          </p>
          
          <p style="margin-bottom:15px;color:#374151;">
            Our technical team in Finland is already working on the issue to ensure it does not happen again. We completely understand how disappointed you must have felt after preparing and waiting for the exam. Please don’t be disheartened — your effort and patience truly mean a lot to us.
          </p>
          
          <p style="margin-bottom:15px;color:#374151;">
            You can now attempt your exam <strong>tomorrow, anytime between 7:00 AM and 8:00 PM (India time)</strong>.
          </p>
          
          <p style="margin-bottom:15px;color:#374151;">
            Once again, we are truly sorry for the inconvenience. The entire Twilight Finland team sends you a heartfelt apology and wishes you the very best for your test tomorrow. 🌍💫
          </p>
        </div>
        
        <!-- Signature Section -->
        <div style="background:#f9fafb;padding:25px 20px;border-top:3px solid #f59e0b;">
          <div style="text-align:left;">
            <p style="margin:0 0 5px 0;color:#0b2d6e;font-size:12px;">Warm regards,</p>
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
      `,
    });

    // Track successful email send
    await trackEmailSent(user.id, email, 'apology', emailSubject, {
      studentName: studentName || user.fullname,
      allowDuplicate
    });

    res.status(200).json({ 
      message: "Apology email sent successfully!",
      user: {
        id: user.id,
        name: user.fullname,
        email: user.email
      }
    });

  } catch (error) {
    console.error("Error sending apology email:", error);
    
    // Track failed email send if user was found
    if (user) {
      await trackEmailFailed(user.id, email, 'apology', emailSubject || 'Apology Email', error.message, {
        studentName: studentName || user.fullname,
        allowDuplicate
      });
    }
    
    res.status(500).json({ 
      message: "Failed to send apology email. Please try again later." 
    });
  }
});

// Helper: Get latest completed Round 1 exam summary for a user
const PASS_PERCENTAGE = 60;
async function getLatestRound1Summary(userId) {
  try {
    const row = await StudentExam.findOne({
      where: { studentId: userId, status: 'COMPLETED' },
      order: [
        ['submittedAt', 'DESC'],
        ['startedAt', 'DESC'],
        ['createdAt', 'DESC'],
      ],
      include: [
        {
          model: Exam,
          as: 'exam',
          attributes: ['id', 'title', 'examCategory', 'totalMarks'],
          where: { examCategory: 'round-1' }
        }
      ]
    });

    if (!row || !row.exam) return null;

    const totalMarks = Number(row.exam.totalMarks || 0);
    const score = Number(row.score || 0);
    const percentage = totalMarks > 0 ? (score / totalMarks) * 100 : 0;
    const qualifyMarks = Math.round((PASS_PERCENTAGE / 100) * totalMarks);
    const shortByMarks = Math.max(qualifyMarks - score, 0);
    const shortByPercentage = Math.max(PASS_PERCENTAGE - percentage, 0);

    return {
      examId: row.examId,
      examTitle: row.exam.title,
      totalMarks,
      score,
      percentage,
      qualifyMarks,
      shortByMarks,
      shortByPercentage,
      isPassed: percentage >= PASS_PERCENTAGE
    };
  } catch (e) {
    console.error('Error fetching Round 1 summary:', e);
    return null;
  }
}

// Helper: Get latest completed Round 2 exam summary for a user (80% pass)
const PASS_PERCENTAGE_R2 = 80;
async function getLatestRound2Summary(userId) {
  try {
    const row = await StudentExam.findOne({
      where: { studentId: userId, status: 'COMPLETED' },
      order: [
        ['submittedAt', 'DESC'],
        ['startedAt', 'DESC'],
        ['createdAt', 'DESC'],
      ],
      include: [
        {
          model: Exam,
          as: 'exam',
          attributes: ['id', 'title', 'examCategory', 'totalMarks'],
          where: { examCategory: 'round-2' }
        }
      ]
    });

    if (!row || !row.exam) return null;

    const totalMarks = Number(row.exam.totalMarks || 0);
    const score = Number(row.score || 0);
    const percentage = totalMarks > 0 ? (score / totalMarks) * 100 : 0;
    const qualifyMarks = Math.round((PASS_PERCENTAGE_R2 / 100) * totalMarks);
    const shortByMarks = Math.max(qualifyMarks - score, 0);
    const shortByPercentage = Math.max(PASS_PERCENTAGE_R2 - percentage, 0);

    return {
      examId: row.examId,
      examTitle: row.exam.title,
      totalMarks,
      score,
      percentage,
      qualifyMarks,
      shortByMarks,
      shortByPercentage,
      isPassed: percentage >= PASS_PERCENTAGE_R2
    };
  } catch (e) {
    console.error('Error fetching Round 2 summary:', e);
    return null;
  }
}

// Helper: Map class to Round 2 Model Paper path if available
function getRound2ModelPaperPath(userClass) {
  try {
    const cls = String(userClass || '').trim();
    if (!cls) return null;
    const filename = `Model paper Round 2 Grade -${cls}.pdf`;
    const filePath = path.join('assets', 'samplepaperround2', filename);
    if (fs.existsSync(filePath)) {
      return filePath;
    }
    return null; // No attachment if not found for class
  } catch (e) {
    console.error('Error resolving Round 2 model paper path:', e);
    return null;
  }
}

// ✅ Send "Round 2 Selected" email (single)
router.post('/round2-selected', async (req, res) => {
  const { email, studentName, allowDuplicate = false } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'Email is required.' });
  }

  let user = null;
  const emailSubject = 'Global Science Quest – Round 2 Selection & Model Paper';

  try {
    // Find user
    user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ message: 'User not found with this email address.' });
    }

    // Prevent duplicates
    if (!allowDuplicate) {
      const alreadyReceived = await hasUserReceivedEmail(user.id, 'round2_selected');
      if (alreadyReceived) {
        return res.status(409).json({ 
          message: 'Round 2 Selected email has already been sent to this user.',
          suggestion: 'Set allowDuplicate=true in request body to send anyway.'
        });
      }
    }

    // Get Round 1 summary and ensure PASS
    const summary = await getLatestRound1Summary(user.id);
    if (!summary) {
      return res.status(400).json({ message: 'No Round 1 exam record found for this user.' });
    }
    if (!summary.isPassed) {
      return res.status(400).json({ message: 'User did not qualify Round 1. This email is only for Round 1 passed students.' });
    }

    const round2PaperPath = getRound2ModelPaperPath(user.class);

    // Compose email
    await transporter.sendMail({
      from: `"${COMPANY_NAME}" <${SUPPORT_EMAIL_SENDER}>`,
      to: email,
      subject: emailSubject,
      attachments: [
        { filename: 'logo.jpg', path: 'assets/logo/logo.jpg', cid: 'companylogo' },
        ...(round2PaperPath ? [{ filename: path.basename(round2PaperPath), path: round2PaperPath }] : [])
      ],
      html: `
      <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;line-height:1.6;color:#374151;background:#f9fafb;">
        <!-- Header -->
        <div style="background:#0b2d6e;padding:20px;text-align:center;">
          <div style="color:#fff;font-size:24px;font-weight:bold;">TWILIGHT FINLAND</div>
        </div>

        <!-- Main Content -->
        <div style="padding:30px 20px;background:#fff;">
          <h2 style="color:#0b2d6e;margin-bottom:20px;font-size:22px;">Dear ${studentName || user.fullname || 'Student'},</h2>

          <p style="margin-bottom:15px;color:#374151;">Congratulations!</p>

          <!-- Score Summary Box -->
          <div style="background:#ecfdf5;padding:20px;border-radius:8px;margin:15px 0;border-left:4px solid #10b981;">
            <p style="margin:0;color:#065f46;font-size:16px;">
              You have scored <strong style="color:#0b2d6e;">${Math.round(summary.score)}</strong> marks with an overall <strong style="color:#0b2d6e;">${summary.percentage.toFixed(2)}%</strong> in Round 1.
            </p>
          </div>

          <p style="margin-bottom:12px;color:#374151;">You have qualified for <strong style="color:#0b2d6e;">Round 2</strong> of the Global Science Quest, scheduled on <strong>23rd November 2025</strong>.</p>

          <div style="background:#f9fafb;padding:16px;border-radius:8px;margin:15px 0;border-left:4px solid #3ba9f4;">
            <p style="margin:0;color:#374151;">The Round 2 Model Paper is attached to help you prepare.</p>
            ${round2PaperPath ? '' : '<p style="margin-top:8px;color:#9ca3af;">(Model paper attachment is not available for your class.)</p>'}
          </div>

          <!-- Note Box -->
          <div style="background:#fff3cd;padding:16px;border-radius:8px;margin:15px 0;border-left:4px solid #f59e0b;">
            <p style="margin:0;color:#374151;">
              <strong>Note:</strong> To qualify for Round 3, you must score at least <strong>80%</strong> in Round 2.
            </p>
          </div>

          <!-- Motivation Box -->
          <div style="background:#e0f2fe;padding:16px;border-radius:8px;margin:15px 0;border-left:4px solid #3ba9f4;">
            <p style="margin:0;color:#374151;">Keep giving your best — great achievements start with small, consistent efforts.</p>
          </div>

          <p style="margin-bottom:15px;color:#374151;">If you have any questions, please write to us at <a href="mailto:${SUPPORT_EMAIL}" style="color:#3ba9f4;text-decoration:none;">${SUPPORT_EMAIL}</a>.</p>
        </div>

        <!-- Signature Section -->
        <div style="background:#f9fafb;padding:25px 20px;border-top:3px solid #f59e0b;">
          <div style="text-align:left;">
            <p style="margin:0 0 5px 0;color:#0b2d6e;font-size:12px;">Warm regards,</p>
            <p style="margin:0 0 20px 0;color:#0b2d6e;font-size:12px;font-weight:bold;">Twilight Finland Team</p>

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
      `,
    });

    await trackEmailSent(user.id, email, 'round2_selected', emailSubject, {
      score: Math.round(summary.score),
      percentage: Number(summary.percentage.toFixed(2)),
      totalMarks: summary.totalMarks,
      round2PaperAttached: Boolean(round2PaperPath)
    });

    return res.json({ message: 'Round 2 Selected email sent successfully!' });
  } catch (error) {
    if (user) {
      await trackEmailFailed(user.id, email, 'round2_selected', emailSubject, error.message);
    }
    console.error('Error sending Round 2 Selected email:', error);
    return res.status(500).json({ message: 'Failed to send Round 2 Selected email', error: error.message });
  }
});

// ✅ Send "Stage 3 Instructions" email (single) - only for Round 2 passed (80%+)
router.post('/stage3-instructions', async (req, res) => {
  const { email, studentName, allowDuplicate = false } = req.body;
  if (!email) {
    return res.status(400).json({ message: 'Email is required.' });
  }

  let user = null;
  const emailSubject = '🎉 Congratulations! You Are Selected for Stage 3 – Global Science Quest 🏆';

  try {
    user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ message: 'User not found with this email address.' });
    }

    const r2 = await getLatestRound2Summary(user.id);
    if (!r2) {
      return res.status(400).json({ message: 'No Round 2 exam record found for this user.' });
    }
    if (!r2.isPassed) {
      return res.status(400).json({ message: 'User did not qualify Round 2 (80%+ required). This email is only for Round 2 passed students.' });
    }

    if (!allowDuplicate) {
      const alreadyReceived = await hasUserReceivedEmail(user.id, 'stage3_instructions');
      if (alreadyReceived) {
        return res.status(409).json({ 
          message: 'Stage 3 Instructions email has already been sent to this user.',
          suggestion: 'Set allowDuplicate=true in request body to send anyway.'
        });
      }
    }


    await transporter.sendMail({
      from: `"${COMPANY_NAME}" <${SUPPORT_EMAIL_SENDER}>`,
      to: email,
      subject: emailSubject,
      attachments: [
        { filename: 'logo.jpg', path: 'assets/logo/logo.jpg', cid: 'companylogo' },
      ],
      html: `
      <div style="max-width:650px;margin:0 auto;font-family:Arial,sans-serif;line-height:1.65;color:#374151;background:#f9fafb;">
        <div style="background:#0b2d6e;padding:22px;text-align:center;">
          <div style="color:#fff;font-size:24px;font-weight:bold;">TWILIGHT FINLAND</div>
          <div style="color:#f59e0b;font-size:15px;margin-top:6px;">Global IQ Olympiad Team 🏆</div>
        </div>
        <div style="padding:28px 22px;background:#fff;">
          <h2 style="color:#0b2d6e;margin:0 0 10px 0;font-size:22px;">🌟 Congratulations! You Are Selected for Stage 3 – Global Science Quest</h2>
          <p style="margin:8px 0;color:#374151;">Dear ${studentName || user.fullname || 'Student'},</p>
          <p style="margin:8px 0;color:#374151;">Congratulations on successfully clearing <strong>Stage 2 of the Global Science Quest!</strong></p>
          <p style="margin:8px 0;color:#374151;">Your hard work, scientific curiosity, and dedication have brought you to the Final Round – Stage 3, and we are extremely proud of you.</p>
          <div style="background:#ecfdf5;padding:16px;border-radius:8px;margin:16px 0;border-left:4px solid #10b981;">
            <p style="margin:0;color:#065f46;font-size:15px;">Round 2 Score: <strong style="color:#0b2d6e;">${Math.round(r2.score)}</strong> / ${r2.totalMarks} (<strong style="color:#0b2d6e;">${r2.percentage.toFixed(2)}%</strong>)</p>
          </div>
          <h3 style="color:#0b2d6e;margin:18px 0 10px 0;font-size:18px;">Stage 3 – Innovation Project (Final Round)</h3>
          <ul style="margin:0 0 10px 18px;color:#374151;">
            <li style="margin-bottom:6px;">🗓 Final Round Date: 18 January 2026 (Date may vary by region. Please confirm with your school.)</li>
            <li style="margin-bottom:6px;">🗓 Project Report Submission Deadline: 15 January 2026</li>
            <li style="margin-bottom:6px;">💰 Stage 3 Participation Fee: ₹330</li>
          </ul>
          <p style="margin:8px 0;color:#374151;">All students who wish to participate in Stage 3 must complete the payment of ₹330. Kindly pay the fee at your school.</p>
          <p style="margin:8px 0;color:#374151;">In Stage 3, each student must prepare a Science Innovation Project based on any ONE topic from the syllabus (subject index) already provided to you.</p>
          <p style="margin:8px 0;color:#374151;">Your project may be experimental, creative, technology-based, or research-based.</p>
          <div style="background:#fff7ed;padding:16px;border-radius:8px;margin:16px 0;border-left:4px solid #f59e0b;">
            <h4 style="color:#0b2d6e;margin:0 0 8px 0;font-size:16px;">🔹 Project Options (Choose ANY ONE)</h4>
            <ol style="margin:0;padding-left:18px;color:#374151;">
              <li style="margin-bottom:6px;">Live Working Model</li>
              <li style="margin-bottom:6px;">Science Experiment Demonstration</li>
              <li style="margin-bottom:6px;">Technology / Innovation Prototype</li>
              <li style="margin-bottom:6px;">Research & Survey-Based Study</li>
              <li style="margin-bottom:6px;">Environmental Improvement Project</li>
              <li style="margin-bottom:0;">Creative Model or Simulation</li>
            </ol>
          </div>
          <div style="background:#eef2ff;padding:16px;border-radius:8px;margin:16px 0;border-left:4px solid #6366f1;">
            <h4 style="color:#0b2d6e;margin:0 0 8px 0;font-size:16px;">📄 Stage 3 Report (1 Page) — Submit before 15 January 2026</h4>
            <ul style="margin:0;padding-left:18px;color:#374151;">
              <li style="margin-bottom:6px;">Project Title</li>
              <li style="margin-bottom:6px;">Aim of the Project</li>
              <li style="margin-bottom:6px;">Objective Behind Choosing This Topic</li>
              <li style="margin-bottom:6px;">Short Explanation of What You Will Present</li>
              <li style="margin-bottom:6px;">Materials Used (if applicable)</li>
              <li style="margin-bottom:0;">Expected Outcome</li>
            </ul>
          </div>
          <div style="background:#e0f2fe;padding:16px;border-radius:8px;margin:16px 0;border-left:4px solid #3ba9f4;">
            <h4 style="color:#0b2d6e;margin:0 0 8px 0;font-size:16px;">🎥 Stage 3 – Live Online Jury Round (18 January 2026)</h4>
            <p style="margin:8px 0;color:#374151;">The final round will be conducted online in front of an international jury.</p>
            <ul style="margin:0;padding-left:18px;color:#374151;">
              <li style="margin-bottom:6px;">Show your project live on camera</li>
              <li style="margin-bottom:6px;">Explain your concept</li>
              <li style="margin-bottom:0;">Answer questions asked by the jury</li>
            </ul>
          </div>
          <div style="background:#f9fafb;padding:16px;border-radius:8px;margin:16px 0;border-left:4px solid #10b981;">
            <h4 style="color:#0b2d6e;margin:0 0 8px 0;font-size:16px;">Special Note for Grades 1 & 2</h4>
            <p style="margin:8px 0;color:#374151;">Parents are allowed to accompany the child during the live round to help maintain discipline, behaviour, and proper presentation conduct.</p>
            <p style="margin:8px 0;color:#374151;">However, the explanation of the project must be done by the student only.</p>
          </div>
          <h3 style="color:#0b2d6e;margin:18px 0 10px 0;font-size:18px;">We Believe in You!</h3>
          <p style="margin:8px 0;color:#374151;">Reaching Stage 3 is already a wonderful achievement. Prepare confidently and give your best performance in the final round.</p>
          <p style="margin:8px 0;color:#374151;">If you have any questions, feel free to contact us.</p>
          <p style="margin:8px 0;color:#374151;">Wishing you all the best for Stage 3!</p>
          <p style="margin:8px 0;color:#374151;">Twilight Finland – Global Science Quest Team</p>
          <p style="margin:12px 0 0 0;color:#374151;">For support, write to <a href="mailto:${SUPPORT_EMAIL}" style="color:#3ba9f4;text-decoration:none;">${SUPPORT_EMAIL}</a>.</p>
        </div>
        <div style="background:#f9fafb;padding:22px;border-top:3px solid #f59e0b;">
          <div style="text-align:left;">
            <p style="margin:0 0 5px 0;color:#0b2d6e;font-size:12px;">Warm regards,</p>
            <p style="margin:0 0 18px 0;color:#0b2d6e;font-size:12px;font-weight:bold;">Twilight Finland Team</p>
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
        <div style="background:#0b2d6e;color:#fff;padding:14px;text-align:center;font-size:12px;">
          <p style="margin:0;">&copy; ${new Date().getFullYear()} ${COMPANY_NAME}. All rights reserved.</p>
        </div>
      </div>
      `,
    });

    await trackEmailSent(user.id, email, 'stage3_instructions', emailSubject, {
      score: Math.round(r2.score),
      percentage: Number(r2.percentage.toFixed(2)),
      totalMarks: r2.totalMarks
    });

    return res.json({ message: 'Stage 3 instructions email sent successfully!' });
  } catch (error) {
    if (user) {
      await trackEmailFailed(user.id, email, 'stage3_instructions', emailSubject, error.message);
    }
    return res.status(500).json({ message: 'Failed to send Stage 3 instructions email', error: error.message });
  }
});

// ✅ Bulk "Stage 3 Instructions" email - only Round 2 passed students
router.post('/bulk-stage3-instructions', async (req, res) => {
  const { students } = req.body;
  if (!students || !Array.isArray(students) || students.length === 0) {
    return res.status(400).json({ message: 'Students array is required and must contain at least one student.' });
  }

  const results = {
    total: students.length,
    successful: 0,
    failed: 0,
    skipped: 0,
    errors: [],
    skippedEmails: []
  };

  const emailSubject = '🎉 Congratulations! You Are Selected for Stage 3 – Global Science Quest 🏆';

  try {
    const batchPromises = students.map(async (student, index) => {
      let user = null;
      try {
        user = await findUserByEmail(student.email);
        if (!user) {
          results.failed++;
          results.errors.push({ email: student.email, name: student.studentName || student.name || 'Unknown', error: 'User not found with this email address' });
          return { success: false, email: student.email, error: 'User not found' };
        }

        const r2 = await getLatestRound2Summary(user.id);
        if (!r2 || !r2.isPassed) {
          results.skipped++;
          results.skippedEmails.push({ email: student.email, name: student.studentName || student.name || user.fullname, reason: 'User did not qualify Round 2 (80%+)' });
          return { success: false, email: student.email, skipped: true, reason: 'Not qualified' };
        }


        await transporter.sendMail({
          from: `"${COMPANY_NAME}" <${SUPPORT_EMAIL_SENDER}>`,
          to: student.email,
          subject: emailSubject,
          attachments: [ { filename: 'logo.jpg', path: 'assets/logo/logo.jpg', cid: 'companylogo' } ],
          html: `
          <div style="max-width:650px;margin:0 auto;font-family:Arial,sans-serif;line-height:1.65;color:#374151;background:#f9fafb;">
            <div style="background:#0b2d6e;padding:22px;text-align:center;">
              <div style="color:#fff;font-size:24px;font-weight:bold;">TWILIGHT FINLAND</div>
              <div style="color:#f59e0b;font-size:15px;margin-top:6px;">Global IQ Olympiad Team 🏆</div>
            </div>
            <div style="padding:28px 22px;background:#fff;">
              <h2 style="color:#0b2d6e;margin:0 0 10px 0;font-size:22px;">🌟 Congratulations! You Are Selected for Stage 3 – Global Science Quest</h2>
              <p style="margin:8px 0;color:#374151;">Dear ${student.studentName || student.name || user.fullname},</p>
              <p style="margin:8px 0;color:#374151;">Congratulations on successfully clearing <strong>Stage 2 of the Global Science Quest!</strong></p>
              <p style="margin:8px 0;color:#374151;">Your hard work, scientific curiosity, and dedication have brought you to the Final Round – Stage 3, and we are extremely proud of you.</p>
              <div style="background:#ecfdf5;padding:16px;border-radius:8px;margin:16px 0;border-left:4px solid #10b981;">
                <p style="margin:0;color:#065f46;font-size:15px;">Round 2 Score: <strong style="color:#0b2d6e;">${Math.round(r2.score)}</strong> / ${r2.totalMarks} (<strong style="color:#0b2d6e;">${r2.percentage.toFixed(2)}%</strong>)</p>
              </div>
              <h3 style="color:#0b2d6e;margin:18px 0 10px 0;font-size:18px;">Stage 3 – Innovation Project (Final Round)</h3>
              <ul style="margin:0 0 10px 18px;color:#374151;">
                <li style="margin-bottom:6px;">🗓 Final Round Date: 18 January 2026 (Date may vary by region. Please confirm with your school.)</li>
                <li style="margin-bottom:6px;">🗓 Project Report Submission Deadline: 15 January 2026</li>
                <li style="margin-bottom:6px;">💰 Stage 3 Participation Fee: ₹330</li>
              </ul>
              <p style="margin:8px 0;color:#374151;">All students who wish to participate in Stage 3 must complete the payment of ₹330. Kindly pay the fee at your school.</p>
              <p style="margin:8px 0;color:#374151;">In Stage 3, each student must prepare a Science Innovation Project based on any ONE topic from the syllabus (subject index) already provided to you.</p>
              <p style="margin:8px 0;color:#374151;">Your project may be experimental, creative, technology-based, or research-based.</p>
              <div style="background:#fff7ed;padding:16px;border-radius:8px;margin:16px 0;border-left:4px solid #f59e0b;">
                <h4 style="color:#0b2d6e;margin:0 0 8px 0;font-size:16px;">🔹 Project Options (Choose ANY ONE)</h4>
                <ol style="margin:0;padding-left:18px;color:#374151;">
                  <li style="margin-bottom:6px;">Live Working Model</li>
                  <li style="margin-bottom:6px;">Science Experiment Demonstration</li>
                  <li style="margin-bottom:6px;">Technology / Innovation Prototype</li>
                  <li style="margin-bottom:6px;">Research & Survey-Based Study</li>
                  <li style="margin-bottom:6px;">Environmental Improvement Project</li>
                  <li style="margin-bottom:0;">Creative Model or Simulation</li>
                </ol>
              </div>
              <div style="background:#eef2ff;padding:16px;border-radius:8px;margin:16px 0;border-left:4px solid #6366f1;">
                <h4 style="color:#0b2d6e;margin:0 0 8px 0;font-size:16px;">📄 Stage 3 Report (1 Page) — Submit before 15 January 2026</h4>
                <ul style="margin:0;padding-left:18px;color:#374151;">
                  <li style="margin-bottom:6px;">Project Title</li>
                  <li style="margin-bottom:6px;">Aim of the Project</li>
                  <li style="margin-bottom:6px;">Objective Behind Choosing This Topic</li>
                  <li style="margin-bottom:6px;">Short Explanation of What You Will Present</li>
                  <li style="margin-bottom:6px;">Materials Used (if applicable)</li>
                  <li style="margin-bottom:0;">Expected Outcome</li>
                </ul>
              </div>
              <div style="background:#e0f2fe;padding:16px;border-radius:8px;margin:16px 0;border-left:4px solid #3ba9f4;">
                <h4 style="color:#0b2d6e;margin:0 0 8px 0;font-size:16px;">🎥 Stage 3 – Live Online Jury Round (18 January 2026)</h4>
                <p style="margin:8px 0;color:#374151;">The final round will be conducted online in front of an international jury.</p>
                <ul style="margin:0;padding-left:18px;color:#374151;">
                  <li style="margin-bottom:6px;">Show your project live on camera</li>
                  <li style="margin-bottom:6px;">Explain your concept</li>
                  <li style="margin-bottom:0;">Answer questions asked by the jury</li>
                </ul>
              </div>
              <div style="background:#f9fafb;padding:16px;border-radius:8px;margin:16px 0;border-left:4px solid #10b981;">
                <h4 style="color:#0b2d6e;margin:0 0 8px 0;font-size:16px;">Special Note for Grades 1 & 2</h4>
                <p style="margin:8px 0;color:#374151;">Parents are allowed to accompany the child during the live round to help maintain discipline, behaviour, and proper presentation conduct.</p>
                <p style="margin:8px 0;color:#374151;">However, the explanation of the project must be done by the student only.</p>
              </div>
              <h3 style="color:#0b2d6e;margin:18px 0 10px 0;font-size:18px;">We Believe in You!</h3>
              <p style="margin:8px 0;color:#374151;">Reaching Stage 3 is already a wonderful achievement. Prepare confidently and give your best performance in the final round.</p>
              <p style="margin:8px 0;color:#374151;">If you have any questions, feel free to contact us.</p>
              <p style="margin:8px 0;color:#374151;">Wishing you all the best for Stage 3!</p>
              <p style="margin:8px 0;color:#374151;">Twilight Finland – Global Science Quest Team</p>
              <p style="margin:12px 0 0 0;color:#374151;">For support, write to <a href="mailto:${SUPPORT_EMAIL}" style="color:#3ba9f4;text-decoration:none;">${SUPPORT_EMAIL}</a>.</p>
            </div>
            <div style="background:#f9fafb;padding:22px;border-top:3px solid #f59e0b;">
              <div style="text-align:left;">
                <p style="margin:0 0 5px 0;color:#0b2d6e;font-size:12px;">Warm regards,</p>
                <p style="margin:0 0 18px 0;color:#0b2d6e;font-size:12px;font-weight:bold;">Twilight Finland Team</p>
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
            <div style="background:#0b2d6e;color:#fff;padding:14px;text-align:center;font-size:12px;">
              <p style="margin:0;">&copy; ${new Date().getFullYear()} ${COMPANY_NAME}. All rights reserved.</p>
            </div>
          </div>
          `,
        });

        await trackEmailSent(user.id, student.email, 'stage3_instructions', emailSubject, {
          score: Math.round(r2.score),
          percentage: Number(r2.percentage.toFixed(2)),
          totalMarks: r2.totalMarks
        });

        results.successful++;
        return { success: true, email: student.email, userId: user.id };
      } catch (error) {
        if (user) {
          await trackEmailFailed(user.id, student.email, 'stage3_instructions', emailSubject, error.message);
        }
        results.failed++;
        results.errors.push({ email: student.email, name: student.studentName || student.name || 'Unknown', error: error.message });
        return { success: false, email: student.email, error: error.message };
      }
    });

    await Promise.allSettled(batchPromises);
    const responseMessage = `Bulk Stage 3 instructions email operation completed. ${results.successful} emails sent successfully, ${results.failed} failed, ${results.skipped} skipped.`;
    if (results.failed > 0 || results.skipped > 0) {
      res.status(207).json({ message: responseMessage, results });
    } else {
      res.status(200).json({ message: responseMessage, results });
    }
  } catch (error) {
    console.error('Error in bulk Stage 3 instructions email operation:', error);
    res.status(500).json({ message: 'Failed to process bulk Stage 3 instructions email operation.', results });
  }
});

// ✅ Handle Bulk "Round 2 Selected" emails
router.post('/bulk-round2-selected', async (req, res) => {
  const { students, allowDuplicate = false } = req.body;

  if (!students || !Array.isArray(students) || students.length === 0) {
    return res.status(400).json({ message: 'Students array is required and must contain at least one student.' });
  }

  const results = {
    total: students.length,
    successful: 0,
    failed: 0,
    skipped: 0,
    errors: [],
    skippedEmails: []
  };

  const emailSubject = 'Global Science Quest – Round 2 Selection & Model Paper';

  try {
    const batchSize = 10;
    for (let i = 0; i < students.length; i += batchSize) {
      const batch = students.slice(i, i + batchSize);

      const batchPromises = batch.map(async (student, index) => {
        let user = null;
        try {
          user = await findUserByEmail(student.email);
          if (!user) {
            results.failed++;
            results.errors.push({ email: student.email, name: student.studentName || student.name || 'Unknown', error: 'User not found with this email address' });
            return { success: false, email: student.email, error: 'User not found' };
          }

          if (!allowDuplicate) {
            const alreadyReceived = await hasUserReceivedEmail(user.id, 'round2_selected');
            if (alreadyReceived) {
              results.skipped++;
              results.skippedEmails.push({ email: student.email, name: student.studentName || student.name || user.fullname, reason: 'Round 2 Selected email already sent to this user' });
              return { success: false, email: student.email, skipped: true, reason: 'Already received' };
            }
          }

          const summary = await getLatestRound1Summary(user.id);
          if (!summary || !summary.isPassed) {
            results.skipped++;
            results.skippedEmails.push({ email: student.email, name: student.studentName || student.name || user.fullname, reason: 'User did not qualify Round 1' });
            return { success: false, email: student.email, skipped: true, reason: 'Not qualified' };
          }

          const round2PaperPath = getRound2ModelPaperPath(user.class);

          await transporter.sendMail({
            from: `"${COMPANY_NAME}" <${SUPPORT_EMAIL_SENDER}>`,
            to: student.email,
            subject: emailSubject,
            attachments: [
              { filename: 'logo.jpg', path: 'assets/logo/logo.jpg', cid: 'companylogo' },
              ...(round2PaperPath ? [{ filename: path.basename(round2PaperPath), path: round2PaperPath }] : [])
            ],
            html: `
            <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;line-height:1.6;color:#374151;background:#f9fafb;">
              <div style="background:#0b2d6e;padding:20px;text-align:center;">
                <div style="color:#fff;font-size:24px;font-weight:bold;">TWILIGHT FINLAND</div>
              </div>
              <div style="padding:30px 20px;background:#fff;">
                <h2 style="color:#0b2d6e;margin-bottom:20px;font-size:22px;">Dear ${student.studentName || student.name || user.fullname},</h2>
                <p style="margin-bottom:15px;color:#374151;">Congratulations!</p>
                <div style="background:#ecfdf5;padding:20px;border-radius:8px;margin:15px 0;border-left:4px solid #10b981;">
                  <p style="margin:0;color:#065f46;font-size:16px;">You have scored <strong style="color:#0b2d6e;">${Math.round(summary.score)}</strong> marks with an overall <strong style="color:#0b2d6e;">${summary.percentage.toFixed(2)}%</strong> in Round 1.</p>
                </div>
                <p style="margin-bottom:12px;color:#374151;">You have qualified for <strong style="color:#0b2d6e;">Round 2</strong> of the Global Science Quest, scheduled on <strong>23rd November 2025</strong>.</p>
                <div style="background:#f9fafb;padding:16px;border-radius:8px;margin:15px 0;border-left:4px solid #3ba9f4;">
                  <p style="margin:0;color:#374151;">The Round 2 Model Paper is attached to help you prepare.</p>
                  ${round2PaperPath ? '' : '<p style="margin-top:8px;color:#9ca3af;">(Model paper attachment is not available for your class.)</p>'}
                </div>
                <div style="background:#fff3cd;padding:16px;border-radius:8px;margin:15px 0;border-left:4px solid #f59e0b;">
                  <p style="margin:0;color:#374151;"><strong>Note:</strong> To qualify for Round 3, you must score at least <strong>80%</strong> in Round 2.</p>
                </div>
                <div style="background:#e0f2fe;padding:16px;border-radius:8px;margin:15px 0;border-left:4px solid #3ba9f4;">
                  <p style="margin:0;color:#374151;">Keep giving your best — great achievements start with small, consistent efforts.</p>
                </div>
                <p style="margin-bottom:15px;color:#374151;">If you have any questions, please write to us at <a href="mailto:${SUPPORT_EMAIL}" style="color:#3ba9f4;text-decoration:none;">${SUPPORT_EMAIL}</a>.</p>
              </div>
              <div style="background:#f9fafb;padding:25px 20px;border-top:3px solid #f59e0b;">
                <div style="text-align:left;">
                  <p style="margin:0 0 5px 0;color:#0b2d6e;font-size:12px;">Warm regards,</p>
                  <p style="margin:0 0 20px 0;color:#0b2d6e;font-size:12px;font-weight:bold;">Twilight Finland Team</p>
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
              <div style="background:#0b2d6e;color:#fff;padding:15px;text-align:center;font-size:12px;">
                <p style="margin:0;">&copy; ${new Date().getFullYear()} ${COMPANY_NAME}. All rights reserved.</p>
              </div>
            </div>
            `,
          });

          await trackEmailSent(user.id, student.email, 'round2_selected', emailSubject, {
            score: Math.round(summary.score),
            percentage: Number(summary.percentage.toFixed(2)),
            totalMarks: summary.totalMarks,
            round2PaperAttached: Boolean(round2PaperPath),
            batchIndex: index
          });

          results.successful++;
          return { success: true, email: student.email, userId: user.id };
        } catch (error) {
          if (user) {
            await trackEmailFailed(user.id, student.email, 'round2_selected', emailSubject, error.message, { batchIndex: index });
          }
          results.failed++;
          results.errors.push({ email: student.email, name: student.studentName || student.name || 'Unknown', error: error.message });
          return { success: false, email: student.email, error: error.message };
        }
      });

      await Promise.allSettled(batchPromises);

      if (i + batchSize < students.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    const responseMessage = `Bulk Round 2 Selected email operation completed. ${results.successful} emails sent successfully, ${results.failed} failed, ${results.skipped} skipped.`;
    if (results.failed > 0 || results.skipped > 0) {
      res.status(207).json({ message: responseMessage, results });
    } else {
      res.status(200).json({ message: responseMessage, results });
    }
  } catch (error) {
    console.error('Error in bulk Round 2 Selected email operation:', error);
    res.status(500).json({ message: 'Failed to process bulk Round 2 Selected email operation.', results });
  }
});

// ✅ Send "Round 1 Not Qualified" email (single)
router.post('/round1-failed', async (req, res) => {
  const { email, studentName, allowDuplicate = false } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'Email is required.' });
  }

  let user = null;
  let emailSubject = 'Thank You for Participating in the Global Science Quest';

  try {
    user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ message: 'User not found with this email address.' });
    }

    // Duplicate check (best-effort; untracked type returns false)
    if (!allowDuplicate) {
      const already = await hasUserReceivedEmail(user.id, 'round1_failed');
      if (already) {
        return res.status(409).json({ message: 'Email already sent to this user.' });
      }
    }

    const summary = await getLatestRound1Summary(user.id);
    if (!summary) {
      return res.status(404).json({ message: 'No completed Round 1 exam found for this student.' });
    }

    if (summary.isPassed) {
      return res.status(409).json({ message: 'Student has qualified for Round 2. Skipping email.' });
    }

    const percentStr = summary.percentage.toFixed(1);
    const shortPctStr = summary.shortByPercentage.toFixed(1);

    const name = studentName || user.fullname || 'Student';

    await transporter.sendMail({
      from: `"${COMPANY_NAME}" <${SUPPORT_EMAIL_SENDER}>`,
      to: email,
      subject: emailSubject,
      attachments: [
        { filename: 'logo.jpg', path: 'assets/logo/logo.jpg', cid: 'companylogo' },
      ],
      html: `
      <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;line-height:1.6;color:#374151;background:#f9fafb;">
        <div style="background:#0b2d6e;padding:20px;text-align:center;">
          <div style="color:#fff;font-size:24px;font-weight:bold;">TWILIGHT FINLAND</div>
        </div>
        <div style="padding:30px 20px;background:#fff;">
          <h2 style="color:#0b2d6e;margin-bottom:20px;font-size:22px;">Subject: Thank You for Participating in the Global Science Quest</h2>
          <p style="margin-bottom:15px;color:#374151;">Dear ${name},</p>
          <p style="margin-bottom:15px;color:#374151;">Thank you for participating in the Global Science Quest.</p>
          <p style="margin-bottom:15px;color:#374151;">We truly appreciate your effort and enthusiasm.</p>
          <div style="background:#f9fafb;padding:20px;border-radius:8px;margin:20px 0;border-left:4px solid #f59e0b;">
            <p style="margin:0;color:#374151;">
              You have scored <strong>${summary.score}</strong> marks with an overall <strong>${percentStr}%</strong>. To qualify for Round 2, the minimum required was <strong>${summary.qualifyMarks}</strong> out of <strong>${summary.totalMarks}</strong> marks; you fell short by <strong>${summary.shortByMarks}</strong> marks.
            </p>
          </div>
          <p style="margin-bottom:15px;color:#374151;">We are sorry to inform you that you have not qualified for Round 2 this time.</p>
          <p style="margin-bottom:15px;color:#374151;">However, please remember — every attempt is a step forward in learning. Your participation itself shows courage, curiosity, and willingness to grow.</p>
          <div style="background:#f9fafb;padding:20px;border-radius:8px;margin:20px 0;border-left:4px solid #3ba9f4;">
            <p style="margin:0;color:#374151;">We are soon coming with new Olympiads and exciting learning opportunities, and we would be very happy to see you participate again with the same spirit.</p>
          </div>
          <p style="margin-bottom:15px;color:#374151;">Keep working hard — your best is yet to come!</p>
          <p style="margin-bottom:15px;color:#374151;">If you have any academic questions or need any help, we will be happy to support you.</p>
          <p style="margin-bottom:15px;color:#374151;">You can always email us at <a href="mailto:${SUPPORT_EMAIL}" style="color:#3ba9f4;text-decoration:none;">${SUPPORT_EMAIL}</a>.</p>
          <p style="margin-bottom:15px;color:#374151;">Also, please stay connected with the TwilightX App for upcoming future upgrades, new features, FREE learning material, exciting announcements and much more.</p>
          <p style="margin-bottom:15px;color:#374151;">Warm regards,<br/>Twilight Finland Team</p>
          <div style="margin-top:15px;">
            <img src="cid:companylogo" alt="Twilight Finland Logo" style="max-width:150px;height:auto;border-radius:5px;" />
          </div>
        </div>
        <div style="background:#0b2d6e;color:#fff;padding:15px;text-align:center;font-size:12px;">
          <p style="margin:0;">&copy; ${new Date().getFullYear()} ${COMPANY_NAME}. All rights reserved.</p>
        </div>
      </div>
      `,
    });

    await trackEmailSent(user.id, email, 'round1_failed', emailSubject, {
      percentage: summary.percentage,
      score: summary.score,
      totalMarks: summary.totalMarks,
      shortByMarks: summary.shortByMarks,
      shortByPercentage: summary.shortByPercentage,
      qualifyMarks: summary.qualifyMarks,
    });

    return res.status(200).json({
      message: 'Round 1 not qualified email sent successfully!',
      user: { id: user.id, name: user.fullname, email: user.email },
      summary: {
        score: summary.score,
        totalMarks: summary.totalMarks,
        percentage: summary.percentage,
        shortByMarks: summary.shortByMarks,
        shortByPercentage: summary.shortByPercentage,
      }
    });
  } catch (error) {
    console.error('Error sending Round 1 not qualified email:', error);
    if (user) {
      await trackEmailFailed(user.id, email, 'round1_failed', emailSubject || 'GSQ Thank You (Not Qualified)', error.message);
    }
    return res.status(500).json({ message: 'Failed to send Round 1 not qualified email.' });
  }
});

// ✅ Bulk "Round 1 Not Qualified" email route
router.post('/bulk-round1-failed', async (req, res) => {
  const { students = [], allowDuplicate = false } = req.body;

  if (!Array.isArray(students) || students.length === 0) {
    return res.status(400).json({ message: 'Students array is required and must not be empty.' });
  }
  if (!students.every(s => typeof s.email === 'string' && s.email.length > 3)) {
    return res.status(400).json({ message: 'All students must have a valid email address.' });
  }

  const emailSubject = 'Thank You for Participating in the Global Science Quest';
  const results = {
    total: students.length,
    successful: 0,
    failed: 0,
    skipped: 0,
    errors: [],
    skippedEmails: []
  };

  try {
    for (let i = 0; i < students.length; i++) {
      const student = students[i];
      let user = null;

      try {
        user = await findUserByEmail(student.email);
        if (!user) {
          results.failed++;
          results.errors.push({ email: student.email, name: student.fullname || student.studentName || 'Unknown', error: 'User not found' });
          continue;
        }

        if (!allowDuplicate) {
          const already = await hasUserReceivedEmail(user.id, 'round1_failed');
          if (already) {
            results.skipped++;
            results.skippedEmails.push({ email: student.email, name: student.fullname || user.fullname, reason: 'Already sent' });
            continue;
          }
        }

        const summary = await getLatestRound1Summary(user.id);
        if (!summary) {
          results.skipped++;
          results.skippedEmails.push({ email: student.email, name: user.fullname, reason: 'No completed Round 1 exam' });
          continue;
        }
        if (summary.isPassed) {
          results.skipped++;
          results.skippedEmails.push({ email: student.email, name: user.fullname, reason: 'Qualified for Round 2' });
          continue;
        }

        const percentStr = summary.percentage.toFixed(1);
        const shortPctStr = summary.shortByPercentage.toFixed(1);
        const name = student.studentName || student.fullname || user.fullname || 'Student';

        await transporter.sendMail({
          from: `"${COMPANY_NAME}" <${SUPPORT_EMAIL_SENDER}>`,
          to: student.email,
          subject: emailSubject,
          attachments: [ { filename: 'logo.jpg', path: 'assets/logo/logo.jpg', cid: 'companylogo' } ],
          html: `
          <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;line-height:1.6;color:#374151;background:#f9fafb;">
            <div style="background:#0b2d6e;padding:20px;text-align:center;">
              <div style="color:#fff;font-size:24px;font-weight:bold;">TWILIGHT FINLAND</div>
            </div>
            <div style="padding:30px 20px;background:#fff;">
              <h2 style="color:#0b2d6e;margin-bottom:20px;font-size:22px;">Subject: Thank You for Participating in the Global Science Quest</h2>
              <p style="margin-bottom:15px;color:#374151;">Dear ${name},</p>
              <p style="margin-bottom:15px;color:#374151;">Thank you for participating in the Global Science Quest.</p>
              <p style="margin-bottom:15px;color:#374151;">We truly appreciate your effort and enthusiasm.</p>
              <div style="background:#f9fafb;padding:20px;border-radius:8px;margin:20px 0;border-left:4px solid #f59e0b;">
                <p style="margin:0;color:#374151;">You have scored <strong>${summary.score}</strong> marks with an overall <strong>${percentStr}%</strong>. To qualify for Round 2, the minimum required was <strong>${summary.qualifyMarks}</strong> out of <strong>${summary.totalMarks}</strong> marks; you fell short by <strong>${summary.shortByMarks}</strong> marks.</p>
              </div>
              <p style="margin-bottom:15px;color:#374151;">We are sorry to inform you that you have not qualified for Round 2 this time.</p>
              <p style="margin-bottom:15px;color:#374151;">However, please remember — every attempt is a step forward in learning. Your participation itself shows courage, curiosity, and willingness to grow.</p>
              <div style="background:#f9fafb;padding:20px;border-radius:8px;margin:20px 0;border-left:4px solid #3ba9f4;">
                <p style="margin:0;color:#374151;">We are soon coming with new Olympiads and exciting learning opportunities, and we would be very happy to see you participate again with the same spirit.</p>
              </div>
              <p style="margin-bottom:15px;color:#374151;">Keep working hard — your best is yet to come!</p>
              <p style="margin-bottom:15px;color:#374151;">If you have any academic questions or need any help, we will be happy to support you.</p>
              <p style="margin-bottom:15px;color:#374151;">You can always email us at <a href="mailto:${SUPPORT_EMAIL}" style="color:#3ba9f4;text-decoration:none;">${SUPPORT_EMAIL}</a>.</p>
              <p style="margin-bottom:15px;color:#374151;">Also, please stay connected with the TwilightX App for upcoming future upgrades, new features, FREE learning material, exciting announcements and much more.</p>
              <p style="margin-bottom:15px;color:#374151;">Warm regards,<br/>Twilight Finland Team</p>
              <div style="margin-top:15px;"><img src="cid:companylogo" alt="Twilight Finland Logo" style="max-width:150px;height:auto;border-radius:5px;" /></div>
            </div>
            <div style="background:#0b2d6e;color:#fff;padding:15px;text-align:center;font-size:12px;">
              <p style="margin:0;">&copy; ${new Date().getFullYear()} ${COMPANY_NAME}. All rights reserved.</p>
            </div>
          </div>
          `,
        });

        await trackEmailSent(user.id, student.email, 'round1_failed', emailSubject, {
          percentage: summary.percentage,
          score: summary.score,
          totalMarks: summary.totalMarks,
          shortByMarks: summary.shortByMarks,
          shortByPercentage: summary.shortByPercentage,
          qualifyMarks: summary.qualifyMarks,
        });

        results.successful++;
      } catch (emailError) {
        console.error(`Error sending Round 1 not qualified email to ${student.email}:`, emailError);
        results.failed++;
        results.errors.push({ email: student.email, name: (user ? user.fullname : student.fullname) || 'Unknown', error: emailError.message });
      }
    }

    res.status(200).json({
      message: 'Bulk Round 1 not qualified email process completed!',
      results: {
        total: results.total,
        successful: results.successful,
        failed: results.failed,
        skipped: results.skipped,
        successRate: `${((results.successful / results.total) * 100).toFixed(1)}%`
      },
      details: { errors: results.errors, skippedEmails: results.skippedEmails }
    });
  } catch (error) {
    console.error('Error in bulk Round 1 not qualified email process:', error);
    res.status(500).json({ message: 'Failed to process bulk Round 1 not qualified emails.', error: error.message, results });
  }
});
// ✅ Bulk apology email route
router.post("/bulk-apology", async (req, res) => {
  const { students = [], allowDuplicate = false } = req.body;

  if (!Array.isArray(students) || students.length === 0) {
    return res.status(400).json({ message: "Students array is required and must not be empty." });
  }

  if (!students.every(s => typeof s.email === 'string' && s.email.length > 3)) {
    return res.status(400).json({ 
      message: "All students must have a valid email address." 
    });
  }

  const results = {
    total: students.length,
    successful: 0,
    failed: 0,
    skipped: 0,
    errors: [],
    skippedEmails: []
  };

  try {
    for (let i = 0; i < students.length; i++) {
      const student = students[i];
      let user = null;
      const emailSubject = "Sincere Apology: Mock Test 2 delay and updated schedule";
      
      try {
        // Find user by email
        user = await findUserByEmail(student.email);
        if (!user) {
          results.failed++;
          results.errors.push({
            email: student.email,
            name: student.studentName || student.name || student.fullname || 'Unknown',
            error: 'User not found with this email address'
          });
          console.log(`❌ Email ${i + 1}/${students.length}: User not found - ${student.email}`);
          continue;
        }

        // Check if user already received apology email (unless duplicates are allowed)
        if (!allowDuplicate) {
          const alreadyReceived = await hasUserReceivedEmail(user.id, 'apology');
          if (alreadyReceived) {
            results.skipped++;
            results.skippedEmails.push({
              email: student.email,
              name: student.studentName || student.name || user.fullname,
              reason: 'Apology email already sent to this user'
            });
            console.log(`⏭️ Email ${i + 1}/${students.length}: Already sent - ${student.email}`);
            continue;
          }
        }

        await transporter.sendMail({
          from: `"${COMPANY_NAME}" <${SUPPORT_EMAIL_SENDER}>`,
          to: student.email,
          subject: emailSubject,
          attachments: [
            {
              filename: "logo.jpg",
              path: "assets/logo/logo.jpg",
              cid: "companylogo",
            },
          ],
          html: `
          <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;line-height:1.6;color:#374151;background:#f9fafb;">
            <div style="background:#0b2d6e;padding:20px;text-align:center;">
              <div style="color:#fff;font-size:24px;font-weight:bold;">TWILIGHT FINLAND</div>
            </div>
            <div style="padding:30px 20px;background:#fff;">
              <h2 style="color:#0b2d6e;margin-bottom:20px;font-size:22px;">Dear ${student.studentName || student.name || user.fullname || 'Student'},</h2>
              <p style="margin-bottom:15px;color:#374151;">We sincerely apologise that today’s <strong>Mock Test 2</strong> could not start on time due to unexpected technical issues in the Western region of India (Maharashtra, Gujarat, and Rajasthan).</p>
              <p style="margin-bottom:15px;color:#374151;">Our technical team in Finland is already working on the issue to ensure it does not happen again. We completely understand how disappointed you must have felt after preparing and waiting for the exam. Please don’t be disheartened — your effort and patience truly mean a lot to us.</p>
              <p style="margin-bottom:15px;color:#374151;">You can now attempt your exam <strong>tomorrow, anytime between 7:00 AM and 8:00 PM (India time)</strong>.</p>
              <p style="margin-bottom:15px;color:#374151;">Once again, we are truly sorry for the inconvenience. The entire Twilight Finland team sends you a heartfelt apology and wishes you the very best for your test tomorrow. 🌍💫</p>
            </div>
            <div style="background:#f9fafb;padding:25px 20px;border-top:3px solid #f59e0b;">
              <div style="text-align:left;">
                <p style="margin:0 0 5px 0;color:#0b2d6e;font-size:12px;">Warm regards,</p>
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
            <div style="background:#0b2d6e;color:#fff;padding:15px;text-align:center;font-size:12px;">
              <p style="margin:0;">&copy; ${new Date().getFullYear()} ${COMPANY_NAME}. All rights reserved.</p>
            </div>
          </div>
          `,
        });

        await trackEmailSent(user.id, student.email, 'apology', emailSubject, {
          studentName: student.studentName || student.name || user.fullname,
          allowDuplicate
        });

        results.successful++;
        console.log(`✅ Email ${i + 1}/${students.length}: Sent - ${student.email}`);

      } catch (emailError) {
        console.error(`Error sending apology email to ${student.email}:`, emailError);
        results.failed++;
        results.errors.push({
          email: student.email,
          name: student.studentName || student.name || (user ? user.fullname : 'Unknown'),
          error: emailError.message
        });
      }
    }

    res.status(200).json({
      message: `Bulk apology email process completed!`,
      results: {
        total: results.total,
        successful: results.successful,
        failed: results.failed,
        skipped: results.skipped,
        successRate: `${((results.successful / results.total) * 100).toFixed(1)}%`
      },
      details: {
        errors: results.errors,
        skippedEmails: results.skippedEmails
      }
    });

  } catch (error) {
    console.error("Error in bulk apology email process:", error);
    res.status(500).json({ 
      message: "Failed to process bulk apology emails. Please try again later.",
      error: error.message,
      results
    });
  }
});

// ✅ Handle updated timing notification for Mock Test 2 (India schools only)
router.post("/schedule2", async (req, res) => {
  const { email, studentName, allowDuplicate = false } = req.body;

  if (!email) {
    return res.status(400).json({ 
      message: "Email is required." 
    });
  }

  let user = null;
  
  try {
    // Find user by email
    user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ 
        message: "User not found with this email address." 
      });
    }

    // Check if user already received schedule2 email (unless duplicates are allowed)
    if (!allowDuplicate) {
      const alreadyReceived = await hasUserReceivedEmail(user.id, 'schedule2');
      if (alreadyReceived) {
        return res.status(409).json({ 
          message: "Updated Mock Test 2 schedule email has already been sent to this user.",
          suggestion: "Set allowDuplicate=true in request body to send anyway."
        });
      }
    }

    const emailSubject = "Updated Timing for Global Science Quest – Mock Tests (For Indian Schools Only)";

    // Resolve PDF path with fallback to public URL if not found on disk
    const localGuidePath = path.join(__dirname, "../assets/logo/TwilightXAppExamGuide.pdf");
    const guidePath = fs.existsSync(localGuidePath)
      ? localGuidePath
      : "https://api.twilightfinland.eu/assets/logo/TwilightXAppExamGuide.pdf";

    // 📩 Updated schedule email (Mock Test 2 update)
    await transporter.sendMail({
      from: `"${COMPANY_NAME}" <${SUPPORT_EMAIL_SENDER}>`,
      to: email,
      subject: emailSubject,
      attachments: [
        {
          filename: "logo.jpg",
          path: "assets/logo/logo.jpg", // local path
          cid: "companylogo", // must match the cid in img src
        },
        {
          filename: "TwilightXAppExamGuide.pdf",
          path: guidePath,
          contentType: "application/pdf",
          contentDisposition: "attachment",
        },
      ],
      html: `
      <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;line-height:1.6;color:#374151;background:#f9fafb;">
        <!-- Header -->
        <div style="background:#0b2d6e;padding:20px;text-align:center;">
          <div style="color:#fff;font-size:24px;font-weight:bold;">TWILIGHT FINLAND</div>
          <div style="color:#f59e0b;font-size:16px;margin-top:5px;">Global IQ Olympiad Team! 🏆</div>
        </div>

        <!-- Main Content -->
        <div style="padding:30px 20px;background:#fff;">
          <h2 style="color:#0b2d6e;margin-bottom:20px;font-size:22px;">Dear ${studentName || user.fullname || 'Students'},</h2>

          <p style="margin-bottom:15px;color:#374151;">Greetings from <strong style="color:#0b2d6e;">Twilight Finland – Global IQ Olympiad Team</strong>!</p>

          <p style="margin-bottom:15px;color:#374151;">This is to inform you that the timing for the <strong style="color:#0b2d6e;">Mock Test - 2</strong> has been updated specially for schools participating from India, so that students can attempt the test conveniently after school hours.</p>

          <div style="background:#f9fafb;padding:20px;border-radius:8px;margin:20px 0;border-left:4px solid #f59e0b;">
            <h3 style="color:#0b2d6e;margin-top:0;font-size:18px;">Please note the revised schedule (for Indian participation schools only)</h3>
            <ul style="margin-left:12px;color:#374151;">
              <li style="margin-bottom:8px;">
                <strong>🧠 Mock Test 1 (No Change)</strong><br/>
                📅 Date: 5th November 2025<br/>
                💻 Mode: Online<br/>
                🕠 New Timing: 10:00 AM – 5:00 PM (IST)
              </li>
              <li style="margin-bottom:8px;">
                <strong>🧪 Mock Test 2</strong><br/>
                📅 Date: 7th November 2025<br/>
                💻 Mode: Online<br/>
                🕠 New Exam Start Timing: 5:30 PM<br/>
                <em>Login Time: Please log in by 5:25 PM IST to the exam portal</em>
              </li>
              <li style="margin-bottom:8px;">
                <strong>🏆 Final Exam (No Change)</strong><br/>
                📅 Date: 9th November 2025<br/>
                <span style="display:block;margin-top:6px;">Online Candidates: Exam <strong style="color:#0b2d6e;">will start at 11:00 AM IST</strong> (Login by <strong style="color:#0b2d6e;">10:55 AM</strong>)</span>
                <span style="display:block;">Offline Candidates: Report to your respective school by <strong style="color:#0b2d6e;">10:30 AM</strong>. The exam <strong style="color:#0b2d6e;">will start sharply at 11:00 AM (IST)</strong>.</span>
              </li>
            </ul>
          </div>

          <!-- PDF Guide Note -->
          <div style="background:#fff3cd;padding:20px;border-radius:8px;margin:20px 0;border-left:4px solid #f59e0b;">
            <p style="margin:0;color:#92400e;font-size:14px;">
              📄 <strong>Please note:</strong> The step-by-step <strong>PDF guide on how to take the test through the app</strong> is attached with this email for your reference. Kindly go through it carefully before tomorrow’s <strong>Mock Test 1</strong>.
            </p>
          </div>

          <div style="background:#fef3c7;padding:20px;border-radius:8px;margin:20px 0;border-left:4px solid #f59e0b;">
            <h3 style="color:#92400e;margin-top:0;font-size:16px;">⚠️ Please ensure you log in on time. No extra time or second attempt will be given.</h3>
          </div>

          <div style="background:linear-gradient(135deg, #3ba9f4, #0b2d6e);padding:20px;border-radius:8px;margin:25px 0;text-align:center;">
            <p style="margin:0;font-size:18px;color:#fff;"><strong>We wish you all the best for your preparation and upcoming exams! 🌟</strong></p>
          </div>

          <p style="margin-bottom:15px;color:#374151;">For any support, contact your school coordinator or email us at <a href="mailto:${SUPPORT_EMAIL}" style="color:#3ba9f4;text-decoration:none;">${SUPPORT_EMAIL}</a></p>
        </div>

        <!-- Signature Section -->
        <div style="background:#f9fafb;padding:25px 20px;border-top:3px solid #f59e0b;">
          <div style="text-align:left;">
            <p style="margin:0 0 5px 0;color:#0b2d6e;font-size:12px;">Warm regards,</p>
            <p style="margin:0 0 5px 0;color:#0b2d6e;font-size:12px;font-weight:bold;">TEAM TWILIGHT FINLAND</p>
            <p style="margin:0 0 20px 0;color:#0b2d6e;font-size:12px;font-style:italic;">Global Science Quest</p>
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

    // Track successful email send
    await trackEmailSent(user.id, email, 'schedule2', emailSubject, {
      studentName: studentName || user.fullname,
      allowDuplicate
    });

    res.status(200).json({ 
      message: "Updated Mock Test 2 schedule email sent successfully!",
      user: {
        id: user.id,
        name: user.fullname,
        email: user.email
      }
    });

  } catch (error) {
    console.error("Error sending updated Mock Test 2 schedule email:", error);
    
    // Track failed email send if user was found
    if (user) {
      await trackEmailFailed(user.id, email, 'schedule2', 'Schedule 2 Update Email', error.message, {
        studentName: studentName || (user && user.fullname),
        allowDuplicate
      });
    }
    
    res.status(500).json({ 
      message: "Failed to send updated schedule email. Please try again later." 
    });
  }
});

// ✅ Handle Bulk Global IQ Science Quest welcome emails to selected students
router.post("/bulk-welcome", async (req, res) => {
  // Set CORS headers
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  
  const { students, allowDuplicate = false } = req.body;

  // Validate input
  if (!students || !Array.isArray(students) || students.length === 0) {
    return res.status(400).json({ 
      message: "Students array is required and must contain at least one student." 
    });
  }

  // Validate each student object
  const invalidStudents = students.filter(student => !student.email);
  if (invalidStudents.length > 0) {
    return res.status(400).json({ 
      message: "All students must have a valid email address." 
    });
  }

  const results = {
    total: students.length,
    successful: 0,
    failed: 0,
    skipped: 0,
    errors: [],
    skippedEmails: []
  };

  try {
    // Process emails sequentially to avoid Gmail rate limiting
    // Send one email at a time with delays between each email
    for (let i = 0; i < students.length; i++) {
      const student = students[i];
      let user = null;
      const emailSubject = "Welcome to Global IQ - Science Quest! Your Journey Begins Now ✨";
      
      try {
        // Find user by email
        user = await findUserByEmail(student.email);
        if (!user) {
          results.failed++;
          results.errors.push({
            email: student.email,
            name: student.studentName || student.name || 'Unknown',
            error: 'User not found with this email address'
          });
          console.log(`❌ Email ${i + 1}/${students.length}: User not found - ${student.email}`);
          continue;
        }

        // Check if user already received welcome email (unless duplicates are allowed)
        if (!allowDuplicate) {
          const alreadyReceived = await hasUserReceivedEmail(user.id, 'welcome');
          if (alreadyReceived) {
            results.skipped++;
            results.skippedEmails.push({
              email: student.email,
              name: student.studentName || student.name || user.fullname,
              reason: 'Email already sent to this user'
            });
            console.log(`⏭️ Email ${i + 1}/${students.length}: Already sent - ${student.email}`);
            continue;
          }
        }

        // Send email
        await transporter.sendMail({
          from: `"${COMPANY_NAME}" <${SUPPORT_EMAIL_SENDER}>`,
          to: student.email,
          subject: emailSubject,
          attachments: [
            {
              filename: "logo.jpg",
              path: "assets/logo/logo.jpg",
              cid: "companylogo",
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
              <h2 style="color:#0b2d6e;margin-bottom:20px;font-size:22px;">Dear ${student.studentName || student.name || 'Student'},</h2>
              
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

        // Track successful email send
        await trackEmailSent(user.id, student.email, 'bulk', emailSubject, {
          studentName: student.studentName || student.name || user.fullname,
          allowDuplicate,
          emailIndex: i + 1
        });

        results.successful++;
        console.log(`✅ Email ${i + 1}/${students.length}: Sent successfully - ${student.email}`);

      } catch (error) {
        // Track failed email send if user was found
        if (user) {
          await trackEmailFailed(user.id, student.email, 'bulk', emailSubject, error.message, {
            studentName: student.studentName || student.name || user.fullname,
            allowDuplicate,
            emailIndex: i + 1
          });
        }

        results.failed++;
        results.errors.push({
          email: student.email,
          name: student.studentName || student.name || 'Unknown',
          error: error.message
        });
        console.log(`❌ Email ${i + 1}/${students.length}: Failed - ${student.email} - ${error.message}`);
      }

      // Add delay between emails to prevent Gmail rate limiting
      // Wait 3 seconds between each email (20 emails per minute max)
      if (i < students.length - 1) {
        console.log(`⏳ Waiting 3 seconds before sending next email...`);
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
    }

    // Prepare response
    const responseMessage = `Bulk email operation completed. ${results.successful} emails sent successfully, ${results.failed} failed, ${results.skipped} skipped.`;
    
    if (results.failed > 0 || results.skipped > 0) {
      res.status(207).json({ // 207 Multi-Status
        message: responseMessage,
        results: results
      });
    } else {
      res.status(200).json({
        message: responseMessage,
        results: results
      });
    }

  } catch (error) {
    console.error("Error in bulk email operation:", error);
    res.status(500).json({ 
      message: "Failed to process bulk email operation. Please try again later.",
      results: results
    });
  }
});

// ✅ Handle Bulk Global IQ Science Quest learning material emails to selected students
router.post("/bulk-material", async (req, res) => {
  
  const { students, allowDuplicate = false } = req.body;

  // Validate input
  if (!students || !Array.isArray(students) || students.length === 0) {
    return res.status(400).json({ 
      message: "Students array is required and must contain at least one student." 
    });
  }

  // Validate each student object
  const invalidStudents = students.filter(student => !student.email);
  if (invalidStudents.length > 0) {
    return res.status(400).json({ 
      message: "All students must have a valid email address." 
    });
  }

  const results = {
    total: students.length,
    successful: 0,
    failed: 0,
    skipped: 0,
    errors: [],
    skippedEmails: []
  };

  try {
    // Process emails in batches to avoid overwhelming the email service
    const batchSize = 10;
    for (let i = 0; i < students.length; i += batchSize) {
      const batch = students.slice(i, i + batchSize);
      
      // Send emails concurrently within each batch
      const batchPromises = batch.map(async (student, index) => {
        let user = null;
        const emailSubject = "📘 Your Global IQ – Science Quest Learning Material (Index + Topic 1)";
        
        try {
          // Find user by email
          user = await findUserByEmail(student.email);
          if (!user) {
            results.failed++;
            results.errors.push({
              email: student.email,
              name: student.studentName || student.name || 'Unknown',
              error: 'User not found with this email address'
            });
            return { success: false, email: student.email, error: 'User not found' };
          }

          // Check if user already received material email (unless duplicates are allowed)
          if (!allowDuplicate) {
            const alreadyReceived = await hasUserReceivedEmail(user.id, 'material');
            if (alreadyReceived) {
              results.skipped++;
              results.skippedEmails.push({
                email: student.email,
                name: student.studentName || student.name || user.fullname,
                reason: 'Material email already sent to this user'
              });
              return { success: false, email: student.email, skipped: true, reason: 'Already received' };
            }
          }

          await transporter.sendMail({
            from: `"${COMPANY_NAME}" <${SUPPORT_EMAIL_SENDER}>`,
            to: student.email,
            subject: emailSubject,
            attachments: [
              {
                filename: "logo.jpg",
                path: "assets/logo/logo.jpg",
                cid: "companylogo",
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
                <h2 style="color:#0b2d6e;margin-bottom:20px;font-size:22px;">Dear ${student.studentName || student.name || 'Student'},</h2>
                
                <p style="margin-bottom:15px;color:#374151;">We are excited to share with you the first part of your <strong style="color:#0b2d6e;">Global IQ – Science Quest</strong> preparation material.</p>
                
                <!-- What You Have Received Section -->
                <div style="background:#f9fafb;padding:20px;border-radius:8px;margin:20px 0;border-left:4px solid #f59e0b;">
                  <h3 style="color:#0b2d6e;margin-top:0;font-size:18px;">What You Have Received Today:</h3>
                  <ol style="margin-left:12px;color:#374151;">
                    <li><strong style="color:#0b2d6e;">The Complete Index of your Learning Material</strong></li>
                    <li><strong style="color:#0b2d6e;">Topic 1</strong> – your starting point for preparation</li>
                  </ol>
                  <p style="margin-bottom:0;color:#374151;">👉 Please begin your preparation with <strong style="color:#0b2d6e;">Topic 1</strong>. Once you complete it, we will send you the next topics step by step, so your learning becomes smooth and effective.</p>
                </div>
                
                <!-- Access Material Section -->
                <div style="background:linear-gradient(135deg, #3ba9f4, #0b2d6e);padding:20px;border-radius:8px;margin:25px 0;text-align:center;">
                  <h3 style="color:#fff;margin-top:0;font-size:18px;">Access your learning material online</h3>
                  <p style="margin:10px 0;color:#fff;">You can access and download all materials at:</p>
                  <div style="background:rgba(255,255,255,0.1);padding:10px;border-radius:5px;margin:15px 0;">
                    <a href="https://exam.twilightfinland.eu/login" style="color:#fff;font-size:16px;font-weight:bold;text-decoration:none;">https://exam.twilightfinland.eu/login</a>
                  </div>
                </div>
                
                <!-- Instructions Section -->
                <div style="background:#f9fafb;padding:20px;border-radius:8px;margin:20px 0;">
                  <ul style="margin:0;padding-left:20px;color:#374151;">
                    <li style="margin-bottom:10px;">Click the link, enter your <strong style="color:#0b2d6e;">Login ID and Password</strong>, and you will be able to view and download the files.</li>
                    <li style="margin-bottom:10px;">If you have forgotten your password, click <strong style="color:#0b2d6e;">Reset Password</strong> on the login page to create a new one.</li>
                    <li style="margin-bottom:0;">If you still face any problems, write to us at <a href="mailto:${SUPPORT_EMAIL}" style="color:#3ba9f4;text-decoration:none;">${SUPPORT_EMAIL}</a> and our team will respond immediately to help you.</li>
                  </ul>
                </div>
                
                <!-- Important Notes Section -->
                <div style="background:#fff3cd;padding:20px;border-radius:8px;margin:20px 0;border-left:4px solid #f59e0b;">
                  <h3 style="color:#0b2d6e;margin-top:0;font-size:18px;">Important Notes for You:</h3>
                  <ul style="margin:0;padding-left:20px;color:#374151;">
                    <li style="margin-bottom:10px;">If you are studying from a printout, we recommend taking a <strong style="color:#0b2d6e;">colour print</strong> so that all pictures, diagrams, and visuals are clear and helpful.</li>
                    <li style="margin-bottom:0;">If you face any difficulty or need guidance, please feel free to write to us at <a href="mailto:${SUPPORT_EMAIL}" style="color:#3ba9f4;text-decoration:none;">${SUPPORT_EMAIL}</a> – our team is always ready to support you.</li>
                  </ul>
                </div>
                
                <p style="margin-bottom:15px;color:#374151;">This is just the beginning of your <strong style="color:#0b2d6e;">global academic journey</strong>. Keep learning, keep growing, and remember that every effort you put in today will bring you closer to success tomorrow. 🌟</p>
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

          // Track successful email send
          await trackEmailSent(user.id, student.email, 'material', emailSubject, {
            studentName: student.studentName || student.name || user.fullname,
            allowDuplicate,
            batchIndex: index
          });

          results.successful++;
          return { success: true, email: student.email, userId: user.id };

        } catch (error) {
          // Track failed email send if user was found
          if (user) {
            await trackEmailFailed(user.id, student.email, 'material', emailSubject, error.message, {
              studentName: student.studentName || student.name || user.fullname,
              allowDuplicate,
              batchIndex: index
            });
          }

          results.failed++;
          results.errors.push({
            email: student.email,
            name: student.studentName || student.name || 'Unknown',
            error: error.message
          });
          return { success: false, email: student.email, error: error.message };
        }
      });

      // Wait for current batch to complete before processing next batch
      await Promise.allSettled(batchPromises);
      
      // Add a small delay between batches to avoid rate limiting
      if (i + batchSize < students.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    // Prepare response
    const responseMessage = `Bulk material email operation completed. ${results.successful} emails sent successfully, ${results.failed} failed, ${results.skipped} skipped.`;
    
    if (results.failed > 0 || results.skipped > 0) {
      res.status(207).json({ // 207 Multi-Status
        message: responseMessage,
        results: results
      });
    } else {
      res.status(200).json({
        message: responseMessage,
        results: results
      });
    }

  } catch (error) {
    console.error("Error in bulk material email operation:", error);
    res.status(500).json({ 
      message: "Failed to process bulk material email operation. Please try again later.",
      results: results
    });
  }
});

// ✅ Handle Bulk study material app link emails to selected students
router.post("/bulk-applink", async (req, res) => {
  const { students, appDownloadLink = "https://play.google.com/store/apps/details?id=com.twilightx", allowDuplicate = false } = req.body;

  // Validate input
  if (!students || !Array.isArray(students) || students.length === 0) {
    return res.status(400).json({ 
      message: "Students array is required and must contain at least one student." 
    });
  }

  // Validate each student object
  const invalidStudents = students.filter(student => !student.email);
  if (invalidStudents.length > 0) {
    return res.status(400).json({ 
      message: "All students must have a valid email address." 
    });
  }

  const results = {
    total: students.length,
    successful: 0,
    failed: 0,
    skipped: 0,
    errors: [],
    skippedEmails: []
  };

  try {
    // Process emails sequentially to avoid Gmail rate limiting
    // Send one email at a time with delays between each email
    for (let i = 0; i < students.length; i++) {
      const student = students[i];
      let user = null;
      const emailSubject = "🌟 How's Your Preparation Going? Download Your Study Material Now!";
      
      try {
        // Find user by email
        user = await findUserByEmail(student.email);
        if (!user) {
          results.failed++;
          results.errors.push({
            email: student.email,
            name: student.studentName || student.name || 'Unknown',
            error: 'User not found with this email address'
          });
          console.log(`❌ Email ${i + 1}/${students.length}: User not found - ${student.email}`);
          continue;
        }

        // Check if user already received app link email (unless duplicates are allowed)
        if (!allowDuplicate) {
          const alreadyReceived = await hasUserReceivedEmail(user.id, 'applink');
          if (alreadyReceived) {
            results.skipped++;
            results.skippedEmails.push({
              email: student.email,
              name: student.studentName || student.name || user.fullname,
              reason: 'App link email already sent to this user'
            });
            console.log(`⏭️ Email ${i + 1}/${students.length}: Already sent - ${student.email}`);
            continue;
          }
        }

        // Send email
        await transporter.sendMail({
          from: `"${COMPANY_NAME}" <${SUPPORT_EMAIL_SENDER}>`,
          to: student.email,
          subject: emailSubject,
          attachments: [
            {
              filename: "logo.jpg",
              path: "assets/logo/logo.jpg",
              cid: "companylogo",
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
              <h2 style="color:#0b2d6e;margin-bottom:20px;font-size:22px;">Dear ${student.studentName || student.name || user.fullname || 'Student'},</h2>
              
              <p style="margin-bottom:15px;color:#374151;">Hope your preparation for the <strong style="color:#0b2d6e;">Global Science Quest</strong> is going well! 🌍</p>
              
              <p style="margin-bottom:15px;color:#374151;">All your <strong style="color:#0b2d6e;">study materials</strong> are now available on the <strong style="color:#0b2d6e;">TwilightX App</strong>.</p>
              
              <!-- App Download Section -->
              <div style="background:#f9fafb;padding:25px;border-radius:8px;margin:25px 0;border-left:4px solid #f59e0b;text-align:center;">
                <h3 style="color:#0b2d6e;margin-top:0;font-size:18px;">👉 Download the app on your Android phone:</h3>
                <div style="margin:20px 0;">
                  <a href="${appDownloadLink}" style="display:inline-block;background:linear-gradient(135deg, #3ba9f4, #0b2d6e);color:#fff;padding:15px 30px;text-decoration:none;border-radius:8px;font-weight:bold;font-size:16px;box-shadow:0 4px 8px rgba(0,0,0,0.1);">
                    📱 Download TwilightX App
                  </a>
                </div>
                <p style="margin:10px 0 0 0;color:#374151;font-size:14px;">Click the button above to download from Google Play Store</p>
              </div>
              
              <p style="margin-bottom:15px;color:#374151;">Once downloaded, <strong style="color:#0b2d6e;">login using your registered ID and password</strong> to access your materials and start preparing anytime, anywhere! 📚✨</p>
              
              <!-- Features Section -->
              <div style="background:linear-gradient(135deg, #f9fafb, #e5f3ff);padding:20px;border-radius:8px;margin:20px 0;">
                <h3 style="color:#0b2d6e;margin-top:0;font-size:18px;">What's Available in the App:</h3>
                <ul style="margin-left:12px;color:#374151;">
                  <li><strong style="color:#0b2d6e;">Complete Study Materials</strong> - All topics and chapters</li>
                  <li><strong style="color:#0b2d6e;">Offline Access</strong> - Study without internet</li>
                </ul>
              </div>
              
              <p style="margin-bottom:15px;color:#374151;">Stay motivated and keep learning every day — <strong style="color:#0b2d6e;">success is waiting for you!</strong></p>
              
              <p style="margin-bottom:15px;color:#374151;">If you face any issues with the app or need help, simply write to us at <a href="mailto:${SUPPORT_EMAIL}" style="color:#3ba9f4;text-decoration:none;">${SUPPORT_EMAIL}</a>. Our team is always ready to support you.</p>
              
              <!-- Motivational Section -->
              <div style="background:linear-gradient(135deg, #3ba9f4, #0b2d6e);padding:20px;border-radius:8px;margin:25px 0;text-align:center;">
                <p style="margin:0;font-size:18px;color:#fff;"><strong>Your preparation journey continues!</strong></p>
                <p style="margin:10px 0 0 0;color:#fff;">Download now and take your learning to the next level! 🚀</p>
              </div>
            </div>
            
            <!-- Signature Section -->
            <div style="background:#f9fafb;padding:25px 20px;border-top:3px solid #f59e0b;">
              <div style="text-align:left;">
                <p style="margin:0 0 5px 0;color:#0b2d6e;font-size:12px;">Warm regards,</p>
                <p style="margin:0 0 5px 0;color:#0b2d6e;font-size:12px;font-weight:bold;">TEAM TWILIGHT FINLAND</p>
                <p style="margin:0 0 20px 0;color:#0b2d6e;font-size:12px;font-style:italic;">Global Science Quest</p>
                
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
              .download-button {
                padding: 12px 20px !important;
                font-size: 14px !important;
              }
            }
          </style>
          `,
        });

        // Track successful email send
        await trackEmailSent(user.id, student.email, 'bulk-applink', emailSubject, {
          studentName: student.studentName || student.name || user.fullname,
          appDownloadLink,
          allowDuplicate,
          emailIndex: i + 1
        });

        results.successful++;
        console.log(`✅ Email ${i + 1}/${students.length}: Sent successfully - ${student.email}`);

      } catch (error) {
        // Track failed email send if user was found
        if (user) {
          await trackEmailFailed(user.id, student.email, 'bulk-applink', emailSubject, error.message, {
            studentName: student.studentName || student.name || user.fullname,
            appDownloadLink,
            allowDuplicate,
            emailIndex: i + 1
          });
        }

        results.failed++;
        results.errors.push({
          email: student.email,
          name: student.studentName || student.name || 'Unknown',
          error: error.message
        });
        console.log(`❌ Email ${i + 1}/${students.length}: Failed - ${student.email} - ${error.message}`);
      }

      // Add delay between emails to prevent Gmail rate limiting
      // Wait 3 seconds between each email (20 emails per minute max)
      if (i < students.length - 1) {
        console.log(`⏳ Waiting 3 seconds before sending next email...`);
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
    }

    // Prepare response
    const responseMessage = `Bulk app link email operation completed. ${results.successful} emails sent successfully, ${results.failed} failed, ${results.skipped} skipped.`;
    
    if (results.failed > 0 || results.skipped > 0) {
      res.status(207).json({
        message: responseMessage,
        results,
        appDownloadLink
      });
    } else {
      res.status(200).json({
        message: responseMessage,
        results,
        appDownloadLink
      });
    }

  } catch (error) {
    console.error("Error in bulk app link email operation:", error);
    res.status(500).json({ 
      message: "Failed to process bulk app link emails. Please try again later.",
      results
    });
  }
});

// ✅ Handle Bulk Global IQ Science Quest test schedule emails to selected students
router.post("/bulk-schedule", async (req, res) => {
  // Set CORS headers
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  
  const { students, allowDuplicate = false } = req.body;

  // Validate input
  if (!students || !Array.isArray(students) || students.length === 0) {
    return res.status(400).json({ 
      message: "Students array is required and must contain at least one student." 
    });
  }

  // Validate each student object
  const invalidStudents = students.filter(student => !student.email);
  if (invalidStudents.length > 0) {
    return res.status(400).json({ 
      message: "All students must have a valid email address." 
    });
  }

  const results = {
    total: students.length,
    successful: 0,
    failed: 0,
    skipped: 0,
    errors: [],
    skippedEmails: []
  };

  try {
    // Process emails sequentially to avoid Gmail rate limiting
    // Send one email at a time with delays between each email
    for (let i = 0; i < students.length; i++) {
      const student = students[i];
      let user = null;
      const emailSubject = "🎯 Global Science Quest Test Schedule - Your Olympiad Journey Awaits!";
      
      try {
        // Find user by email
        user = await findUserByEmail(student.email);
        if (!user) {
          results.failed++;
          results.errors.push({
            email: student.email,
            name: student.studentName || student.name || 'Unknown',
            error: 'User not found with this email address'
          });
          console.log(`❌ Email ${i + 1}/${students.length}: User not found - ${student.email}`);
          continue;
        }

        // Check if user already received schedule email (unless duplicates are allowed)
        if (!allowDuplicate) {
          const alreadyReceived = await hasUserReceivedEmail(user.id, 'schedule');
          if (alreadyReceived) {
            results.skipped++;
            results.skippedEmails.push({
              email: student.email,
              name: student.studentName || student.name || user.fullname,
              reason: 'Test schedule email already sent to this user'
            });
            console.log(`⏭️ Email ${i + 1}/${students.length}: Already sent - ${student.email}`);
            continue;
          }
        }

        // Send test schedule email
        await transporter.sendMail({
          from: `"${COMPANY_NAME}" <${SUPPORT_EMAIL_SENDER}>`,
          to: student.email,
          subject: emailSubject,
          attachments: [
            {
              filename: "logo.jpg",
              path: "assets/logo/logo.jpg",
              cid: "companylogo",
            },
          ],
          html: `
          <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;line-height:1.6;color:#374151;background:#f9fafb;">
            <!-- Header -->
            <div style="background:#0b2d6e;padding:20px;text-align:center;">
              <div style="color:#fff;font-size:24px;font-weight:bold;">TWILIGHT FINLAND</div>
              <div style="color:#f59e0b;font-size:16px;margin-top:5px;">Global IQ Olympiad Team! 🏆</div>
            </div>
            
            <!-- Main Content -->
            <div style="padding:30px 20px;background:#fff;">
              <h2 style="color:#0b2d6e;margin-bottom:20px;font-size:22px;">Dear ${student.studentName || student.name || user.fullname || 'Student'},</h2>
              
              <p style="margin-bottom:15px;color:#374151;">Greetings from <strong style="color:#0b2d6e;">Twilight Finland - Global IQ Olympiad Team!</strong> 🏆</p>
              
              <p style="margin-bottom:15px;color:#374151;">We are glad to inform you about the upcoming <strong style="color:#0b2d6e;">Global Science Quest test schedule</strong>. Please read the details carefully and follow the timings strictly:</p>
              
              <!-- Test Schedule Section -->
              <div style="background:#f9fafb;padding:25px;border-radius:8px;margin:25px 0;border-left:4px solid #f59e0b;">
                
                <!-- Mock Test 1 -->
                <div style="margin-bottom:25px;padding:20px;background:#fff;border-radius:8px;border:2px solid #3ba9f4;">
                  <h3 style="color:#0b2d6e;margin:0 0 15px 0;font-size:18px;">🧠 Mock Test 1</h3>
                  <div style="color:#374151;line-height:1.8;">
                    <p style="margin:5px 0;"><strong>Date:</strong> 5th November 2025</p>
                    <p style="margin:5px 0;"><strong>Mode:</strong> Online</p>
                    <p style="margin:5px 0;"><strong>Timing:</strong> Students can attempt the mock test anytime between <strong style="color:#0b2d6e;">10:00 am to 5:00 pm IST</strong></p>
                  </div>
                </div>
                
                <!-- Mock Test 2 -->
                <div style="margin-bottom:25px;padding:20px;background:#fff;border-radius:8px;border:2px solid #f59e0b;">
                  <h3 style="color:#0b2d6e;margin:0 0 15px 0;font-size:18px;">🧪 Mock Test 2</h3>
                  <div style="color:#374151;line-height:1.8;">
                    <p style="margin:5px 0;"><strong>Date:</strong> 7th November 2025</p>
                    <p style="margin:5px 0;"><strong>Mode:</strong> Online</p>
                    <p style="margin:5px 0;"><strong>Exam Start Time:</strong> 11:00 AM IST</p>
                    <p style="margin:5px 0;"><strong>Login Time:</strong> Please log in by <strong style="color:#0b2d6e;">10:55 AM IST</strong> to the exam portal</p>
                  </div>
                </div>
                
                <!-- Final Exam -->
                <div style="padding:20px;background:#fff;border-radius:8px;border:2px solid #10b981;">
                  <h3 style="color:#0b2d6e;margin:0 0 15px 0;font-size:18px;">🏆 Final Exam</h3>
                  <div style="color:#374151;line-height:1.8;">
                    <p style="margin:5px 0;"><strong>Date:</strong> 9th November 2025</p>
                    <p style="margin:5px 0;"><strong>Mode:</strong></p>
                    <ul style="margin:10px 0 10px 20px;color:#374151;">
                      <li><strong style="color:#0b2d6e;">Online Candidates:</strong> Exam starts at <strong>11:00 AM IST</strong>. Students must log in by <strong style="color:#0b2d6e;">10:55 am (IST)</strong></li>
                      <li><strong style="color:#0b2d6e;">Offline Candidates:</strong> Report to your respective school at <strong>10:30 am</strong>. The exam will be conducted from <strong style="color:#0b2d6e;">11:00 AM (IST)</strong></li>
                    </ul>
                  </div>
                </div>
              </div>
              
              <!-- Important Note -->
              <div style="background:#fef3c7;padding:20px;border-radius:8px;margin:20px 0;border-left:4px solid #f59e0b;">
                <h3 style="color:#92400e;margin-top:0;font-size:16px;">⚠️ Note: No extra time or second chance will be given to attempt the exam. Please ensure you are ready and logged in on time.</h3>
              </div>
              
              <p style="margin-bottom:15px;color:#374151;">We wish you all the best for your preparation and upcoming exams!</p>
              
              <p style="margin-bottom:15px;color:#374151;">For any support, contact your school coordinator or reach us through the E-Mail: <a href="mailto:${SUPPORT_EMAIL}" style="color:#3ba9f4;text-decoration:none;">${SUPPORT_EMAIL}</a></p>
              
              <!-- Motivational Section -->
              <div style="background:linear-gradient(135deg, #3ba9f4, #0b2d6e);padding:20px;border-radius:8px;margin:25px 0;text-align:center;">
                <p style="margin:0;font-size:18px;color:#fff;"><strong>Your Global Olympiad journey is about to begin!</strong></p>
                <p style="margin:10px 0 0 0;color:#fff;">Stay prepared, stay confident! 🌟</p>
              </div>
            </div>
            
            <!-- Signature Section -->
            <div style="background:#f9fafb;padding:25px 20px;border-top:3px solid #f59e0b;">
              <div style="text-align:left;">
                <p style="margin:0 0 5px 0;color:#0b2d6e;font-size:12px;">Warm regards,</p>
                <p style="margin:0 0 20px 0;color:#0b2d6e;font-size:12px;font-weight:bold;">Team Twilight Finland</p>
                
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

        // Track successful email send
        await trackEmailSent(user.id, student.email, 'schedule', emailSubject, {
          studentName: student.studentName || student.name || user.fullname,
          allowDuplicate,
          bulkSend: true
        });

        results.successful++;
        console.log(`✅ Email ${i + 1}/${students.length}: Sent successfully - ${student.email}`);

        // Add delay between emails to avoid rate limiting (2 seconds)
        if (i < students.length - 1) {
          console.log(`⏳ Waiting 2 seconds before sending next email...`);
          await new Promise(resolve => setTimeout(resolve, 2000));
        }

      } catch (emailError) {
        console.error(`❌ Email ${i + 1}/${students.length}: Failed to send - ${student.email}:`, emailError.message);
        
        // Track failed email send if user was found
        if (user) {
          await trackEmailFailed(user.id, student.email, 'schedule', emailSubject, emailError.message, {
            studentName: student.studentName || student.name || user.fullname,
            allowDuplicate,
            bulkSend: true
          });
        }
        
        results.failed++;
        results.errors.push({
          email: student.email,
          name: student.studentName || student.name || (user ? user.fullname : 'Unknown'),
          error: emailError.message
        });
      }
    }

    // Return comprehensive results
    res.status(200).json({
      message: `Bulk test schedule email process completed!`,
      results: {
        total: results.total,
        successful: results.successful,
        failed: results.failed,
        skipped: results.skipped,
        successRate: `${((results.successful / results.total) * 100).toFixed(1)}%`
      },
      details: {
        errors: results.errors,
        skippedEmails: results.skippedEmails
      }
    });

  } catch (error) {
    console.error("Error in bulk test schedule email process:", error);
    res.status(500).json({ 
      message: "Failed to process bulk test schedule emails. Please try again later.",
      error: error.message,
      results: {
        total: results.total,
        successful: results.successful,
        failed: results.failed,
        skipped: results.skipped
      }
    });
  }
});

// ✅ Get email status for all students (Admin endpoint)
router.get("/email-status", async (req, res) => {
  try {
    const { userId } = req.query;
    
    if (userId) {
      // Get status for specific user
      const status = await StudentEmailStatus.getEmailStatus(parseInt(userId));
      if (!status) {
        return res.status(404).json({
          success: false,
          message: "Email status not found for this user"
        });
      }
      
      return res.json({
        success: true,
        data: status
      });
    }
    
    // Get all email statuses with user details
    const statuses = await StudentEmailStatus.getAllEmailStatuses({
      order: [['updatedAt', 'DESC']]
    });
    
    res.json({
      success: true,
      data: statuses
    });
    
  } catch (error) {
    console.error('Error fetching email statuses:', error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch email statuses",
      error: error.message
    });
  }
});

// ✅ Get email statistics (Admin endpoint)
router.get("/email-stats", async (req, res) => {
  try {
    const allStatuses = await StudentEmailStatus.getAllEmailStatuses();
    
    const stats = {
      totalUsers: allStatuses.length,
      welcomeEmails: {
        sent: allStatuses.filter(s => s.welcomeEmailSent).length,
        pending: allStatuses.filter(s => !s.welcomeEmailSent).length
      },
      scheduleEmails: {
        sent: allStatuses.filter(s => s.scheduleEmailSent).length,
        pending: allStatuses.filter(s => !s.scheduleEmailSent).length
      },
      materialEmails: {
        sent: allStatuses.filter(s => s.materialEmailSent).length,
        pending: allStatuses.filter(s => !s.materialEmailSent).length
      },
      applinkEmails: {
        sent: allStatuses.filter(s => s.applinkEmailSent).length,
        pending: allStatuses.filter(s => !s.applinkEmailSent).length
      }
    };
    
    res.json({
      success: true,
      data: stats
    });
    
  } catch (error) {
    console.error('Error fetching email statistics:', error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch email statistics",
      error: error.message
    });
  }
});

// ✅ Send "Happy New Year" email (single)
router.post('/happy-new-year', async (req, res) => {
  const { email, studentName, allowDuplicate = false } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'Email is required.' });
  }

  let user = null;
  const emailSubject = '🎉 Happy New Year 2026! A Year of Endless Possibilities Awaits! ✨';

  try {
    // Find user
    user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ message: 'User not found with this email address.' });
    }

    // Prevent duplicates
    if (!allowDuplicate) {
      const alreadyReceived = await hasUserReceivedEmail(user.id, 'happy_new_year');
      if (alreadyReceived) {
        return res.status(409).json({ 
          message: 'Happy New Year email has already been sent to this user.',
          suggestion: 'Set allowDuplicate=true in request body to send anyway.'
        });
      }
    }

    // Compose email
    await transporter.sendMail({
      from: `"${COMPANY_NAME}" <${SUPPORT_EMAIL_SENDER}>`,
      to: email,
      subject: emailSubject,
      attachments: [
        { filename: 'logo.jpg', path: 'assets/logo/logo.jpg', cid: 'companylogo' },
        { filename: 'HappyNewYear.jpeg', path: 'assets/logo/HappyNewYear.jpeg', cid: 'happynewyearlogo' }
      ],
      html: `
      <div style="max-width:650px;margin:0 auto;font-family:Arial,sans-serif;line-height:1.65;color:#374151;background:#f9fafb;">
        <!-- Header with Company Logo -->
        <div style="background:linear-gradient(135deg, #0b2d6e, #3ba9f4);padding:25px;text-align:center;">
          <div style="margin-bottom:15px;">
            <img src="cid:companylogo" alt="Twilight Finland Logo" style="max-width:180px;height:auto;border-radius:8px;" />
          </div>
          <div style="color:#fff;font-size:26px;font-weight:bold;">TWILIGHT FINLAND</div>
          <div style="color:#f59e0b;font-size:16px;margin-top:8px;">Global Learning Excellence 🌟</div>
        </div>
        
        <!-- Main Content -->
        <div style="padding:35px 25px;background:#fff;">
          <div style="text-align:center;margin-bottom:25px;">
            <h1 style="color:#0b2d6e;margin:0;font-size:28px;font-weight:bold;">🎉 Happy New Year, Dear Students and Parents! 🎉</h1>
          </div>
          
          <div style="text-align:center;margin-bottom:25px;">
            <p style="margin:0;font-size:18px;color:#0b2d6e;font-weight:600;">Welcome to 2026! A brand new chapter filled with exciting possibilities is here.</p>
          </div>
          
          <!-- Students Section -->
          <div style="background:#e0f2fe;padding:25px;border-radius:12px;margin:25px 0;border-left:5px solid #3ba9f4;">
            <h2 style="color:#0b2d6e;margin:0 0 15px 0;font-size:20px;font-weight:bold;">🚀 To our amazing students:</h2>
            <p style="margin:0 0 12px 0;color:#374151;font-size:16px;">This year is a fresh start for you to learn, explore, and grow. We believe in your potential!</p>
            <p style="margin:0 0 12px 0;color:#374151;font-size:16px;">Get ready to challenge your brilliant minds with <strong style="color:#0b2d6e;">Olympiads</strong>, open your world with <strong style="color:#0b2d6e;">international opportunities</strong>, and build the <strong style="color:#0b2d6e;">confidence</strong> to reach for the stars.</p>
            <p style="margin:0 0 12px 0;color:#374151;font-size:16px;">Stay curious, dream big, and never be afraid to try something new. We are here to cheer you on every step of the way! 🚀🌍🏆</p>
          </div>
          
          <!-- Parents Section -->
          <div style="background:#f0f9ff;padding:25px;border-radius:12px;margin:25px 0;border-left:5px solid #10b981;">
            <h2 style="color:#0b2d6e;margin:0 0 15px 0;font-size:20px;font-weight:bold;">🤝 To our wonderful parents:</h2>
            <p style="margin:0 0 12px 0;color:#374151;font-size:16px;">Thank you for trusting us with your child's future. As we begin this new year, we are committed to providing them with true <strong style="color:#0b2d6e;">global exposure</strong> and the best learning experiences.</p>
            <p style="margin:0 0 12px 0;color:#374151;font-size:16px;">Let's continue working together to nurture their talents and help them grow into confident, world-ready citizens. Your partnership is invaluable. 🤝🌱</p>
          </div>
          
          <!-- Closing Message -->
          <div style="background:linear-gradient(135deg, #f59e0b, #f97316);padding:25px;border-radius:12px;margin:25px 0;text-align:center;">
            <p style="margin:0 0 10px 0;font-size:18px;color:#fff;font-weight:600;">May this year bring joy, discovery, and incredible success to every one of you.</p>
            <p style="margin:0;font-size:18px;color:#fff;font-weight:600;">Let's make 2026 a fantastic year of learning together!</p>
          </div>
          
          <div style="text-align:center;margin-top:30px;">
            <p style="margin:0;color:#374151;font-size:16px;">Warmest wishes,</p>
            <p style="margin:5px 0 0 0;color:#0b2d6e;font-size:18px;font-weight:bold;">The Twilight Finland Team ✨</p>
          </div>
        </div>
        
        <!-- Happy New Year Image Section -->
        <div style="background:#fff;padding:30px 20px;text-align:center;border-top:2px solid #f59e0b;">
          <div style="background:linear-gradient(135deg, #f8fafc, #e2e8f0);padding:25px;border-radius:15px;border:3px solid #3ba9f4;box-shadow:0 8px 25px rgba(0,0,0,0.1);">
            <h3 style="color:#0b2d6e;margin:0 0 20px 0;font-size:22px;font-weight:bold;">🎊 Celebrating 2026 Together! 🎊</h3>
            <div style="margin:20px 0;">
              <img src="cid:happynewyearlogo" alt="Happy New Year 2026 Celebration" style="max-width:100%;height:auto;border-radius:12px;box-shadow:0 4px 15px rgba(0,0,0,0.2);" />
            </div>
            <p style="margin:15px 0 0 0;color:#374151;font-size:16px;font-style:italic;">Here's to a year filled with learning, growth, and endless possibilities!</p>
          </div>
        </div>
        
        <!-- Signature Section -->
        <div style="background:#f9fafb;padding:25px 20px;border-top:3px solid #f59e0b;">
          <div style="text-align:left;">
            <p style="margin:0 0 5px 0;color:#0b2d6e;font-size:12px;">Warm regards,</p>
            <p style="margin:0 0 20px 0;color:#0b2d6e;font-size:12px;font-weight:bold;">Twilight Finland Team</p>
            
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
      `,
    });

    await trackEmailSent(user.id, email, 'happy_new_year', emailSubject, {
      studentName: studentName || user.fullname,
      allowDuplicate
    });

    return res.json({ message: 'Happy New Year email sent successfully!' });
  } catch (error) {
    if (user) {
      await trackEmailFailed(user.id, email, 'happy_new_year', emailSubject, error.message);
    }
    console.error('Error sending Happy New Year email:', error);
    return res.status(500).json({ message: 'Failed to send Happy New Year email', error: error.message });
  }
});

// ✅ Send "Republic Day" email (single)
router.post('/republic-day', async (req, res) => {
  const { email, studentName, allowDuplicate = false } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'Email is required.' });
  }

  let user = null;
  const emailSubject = '🇮🇳 Happy Republic Day! Celebrating India\'s Democratic Values & Global Learning Excellence ✨';

  try {
    // Find user
    user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ message: 'User not found with this email address.' });
    }

    // Prevent duplicates
    if (!allowDuplicate) {
      const alreadyReceived = await hasUserReceivedEmail(user.id, 'republic_day');
      if (alreadyReceived) {
        return res.status(409).json({ 
          message: 'Republic Day email has already been sent to this user.',
          suggestion: 'Set allowDuplicate=true in request body to send anyway.'
        });
      }
    }

    // Compose email
    await transporter.sendMail({
      from: `"${COMPANY_NAME}" <${SUPPORT_EMAIL_SENDER}>`,
      to: email,
      subject: emailSubject,
      attachments: [
        { filename: 'logo.jpg', path: 'assets/logo/logo.jpg', cid: 'companylogo' },
        { filename: 'RepublicDay.png', path: 'assets/logo/RepublicDay.png', cid: 'republicdaylogo' }
      ],
      html: `
      <div style="max-width:650px;margin:0 auto;font-family:Arial,sans-serif;line-height:1.65;color:#374151;background:#f9fafb;">
        <!-- Header with Company Logo -->
        <div style="background:linear-gradient(135deg, #0b2d6e, #3ba9f4);padding:25px;text-align:center;">
          <div style="margin-bottom:15px;">
            <img src="cid:companylogo" alt="Twilight Finland Logo" style="max-width:180px;height:auto;border-radius:8px;" />
          </div>
          <div style="color:#f59e0b;font-size:16px;margin-top:8px;">Global Learning Excellence 🌟</div>
        </div>
        
        <!-- Main Content -->
        <div style="padding:35px 25px;background:#fff;">
          <div style="text-align:center;margin-bottom:25px;">
            <h1 style="color:#0b2d6e;margin:0;font-size:28px;font-weight:bold;">🇮🇳 Happy Republic Day! 🇮🇳</h1>
          </div>
          
          <div style="text-align:left;margin-bottom:25px;">
            <p style="margin:0 0 15px 0;color:#374151;font-size:16px;">Dear Students, Parents, and Esteemed Partners,</p>
            <p style="margin:0 0 15px 0;color:#374151;font-size:16px;">Warm greetings from Twilight Finland Oy.</p>
          </div>
          
          <!-- Republic Day Message -->
          <div style="background:#fff3cd;padding:25px;border-radius:12px;margin:25px 0;border-left:5px solid #ff6b35;">
            <p style="margin:0 0 15px 0;color:#374151;font-size:16px;">On the proud occasion of India's Republic Day, we extend our heartfelt wishes to all our students, parents, and partners across India. This day stands as a powerful reminder of India's democratic values, unity, and commitment to progress.</p>
          </div>
          
          <!-- Shared Values Section -->
          <div style="background:#e8f5e8;padding:25px;border-radius:12px;margin:25px 0;border-left:5px solid #28a745;">
            <p style="margin:0 0 15px 0;color:#374151;font-size:16px;">At Twilight Finland, we strongly believe in the shared values that connect India and Finland—<strong style="color:#0b2d6e;">quality education</strong>, <strong style="color:#0b2d6e;">innovation</strong>, <strong style="color:#0b2d6e;">equality</strong>, and <strong style="color:#0b2d6e;">future readiness</strong>. Our journey with Indian students and families continues to inspire us, and we remain committed to supporting global learning experiences rooted in trust, excellence, and international collaboration.</p>
          </div>
          
          <!-- Gratitude Section -->
          <div style="background:#f0f9ff;padding:25px;border-radius:12px;margin:25px 0;border-left:5px solid #3ba9f4;">
            <p style="margin:0 0 15px 0;color:#374151;font-size:16px;">We sincerely thank you for being an integral part of the Twilight Finland global learning community. Together, let us continue to empower young minds and build a brighter, more connected future.</p>
          </div>
          
          <!-- Closing Message -->
          <div style="background:linear-gradient(135deg, #ff6b35, #f59e0b);padding:25px;border-radius:12px;margin:25px 0;text-align:center;">
            <p style="margin:0;font-size:18px;color:#fff;font-weight:600;">Wishing you and your families a very Happy Republic Day.</p>
          </div>
        </div>
        
        <!-- Republic Day Image Section -->
        <div style="background:#fff;padding:30px 20px;text-align:center;border-top:2px solid #ff6b35;">
          <div style="background:linear-gradient(135deg, #fff3cd, #ffeaa7);padding:25px;border-radius:15px;border:3px solid #ff6b35;box-shadow:0 8px 25px rgba(0,0,0,0.1);">
            <h3 style="color:#0b2d6e;margin:0 0 20px 0;font-size:22px;font-weight:bold;">🇮🇳 Celebrating India's Republic Day 🇮🇳</h3>
            <div style="margin:20px 0;">
              <img src="cid:republicdaylogo" alt="Republic Day Celebration" style="max-width:100%;height:auto;border-radius:12px;box-shadow:0 4px 15px rgba(0,0,0,0.2);" />
            </div>
            <p style="margin:15px 0 0 0;color:#374151;font-size:16px;font-style:italic;">Honoring India's democratic values and our shared commitment to excellence in education!</p>
          </div>
        </div>
        
        <!-- Signature Section -->
        <div style="background:#0b2d6e;padding:25px 20px;border-top:3px solid #ff6b35;">
          <div style="text-align:left;">
            <p style="margin:0 0 5px 0;color:#fff;font-size:12px;">Warm regards,</p>
            <p style="margin:0 0 20px 0;color:#fff;font-size:12px;font-weight:bold;">Twilight Finland Oy Team</p>
            
            <div style="color:#374151;font-size:14px;line-height:1.6;">
              <p style="margin:2px 0;">📧 <a href="mailto:${SUPPORT_EMAIL}" style="color:#fff;text-decoration:none;">${SUPPORT_EMAIL}</a></p>
              <p style="margin:2px 0;">📞 <a href="tel:${COMPANY_PHONE}" style="color:#fff;text-decoration:none;">${COMPANY_PHONE}</a></p>
              <p style="margin:2px 0;">🌐 <a href="${COMPANY_WEBSITE}" style="color:#fff;text-decoration:none;">${COMPANY_WEBSITE}</a></p>
            </div>
            
            <div style="margin-top:15px;">
              <img src="cid:companylogo" alt="Twilight Finland Logo" style="max-width:150px;height:auto;border-radius:5px;" />
            </div>
          </div>
        </div>
        
        <!-- Footer -->
        <div style="background:#0b2d6e;color:#fff;padding:15px;text-align:center;font-size:12px;">
          <p style="margin:0;">&copy; ${new Date().getFullYear()} Twilight Finland. All rights reserved.</p>
        </div>
      </div>
      `,
    });

    await trackEmailSent(user.id, email, 'republic_day', emailSubject, {
      studentName: studentName || user.fullname,
      allowDuplicate
    });

    return res.json({ message: 'Republic Day email sent successfully!' });
  } catch (error) {
    if (user) {
      await trackEmailFailed(user.id, email, 'republic_day', emailSubject, error.message);
    }
    console.error('Error sending Republic Day email:', error);
    return res.status(500).json({ message: 'Failed to send Republic Day email', error: error.message });
  }
});

// ✅ Bulk "Happy New Year" email
router.post('/bulk-happy-new-year', async (req, res) => {
  const { students } = req.body;
  if (!students || !Array.isArray(students) || students.length === 0) {
    return res.status(400).json({ message: 'Students array is required and must contain at least one student.' });
  }

  const results = {
    total: students.length,
    successful: 0,
    failed: 0,
    skipped: 0,
    errors: [],
    skippedEmails: []
  };

  const emailSubject = '🎉 Happy New Year 2026! A Year of Endless Possibilities Awaits! ✨';

  try {
    const batchPromises = students.map(async (student, index) => {
      let user = null;
      try {
        user = await findUserByEmail(student.email);
        if (!user) {
          results.failed++;
          results.errors.push({ email: student.email, name: student.studentName || student.name || 'Unknown', error: 'User not found with this email address' });
          return { success: false, email: student.email, error: 'User not found' };
        }

        await transporter.sendMail({
          from: `"${COMPANY_NAME}" <${SUPPORT_EMAIL_SENDER}>`,
          to: student.email,
          subject: emailSubject,
          attachments: [
            { filename: 'logo.jpg', path: 'assets/logo/logo.jpg', cid: 'companylogo' },
            { filename: 'HappyNewYear.jpeg', path: 'assets/logo/HappyNewYear.jpeg', cid: 'happynewyearlogo' }
          ],
          html: `
          <div style="max-width:650px;margin:0 auto;font-family:Arial,sans-serif;line-height:1.65;color:#374151;background:#f9fafb;">
            <!-- Header with Company Logo -->
            <div style="background:linear-gradient(135deg, #0b2d6e, #3ba9f4);padding:25px;text-align:center;">
              <div style="margin-bottom:15px;">
                <img src="cid:companylogo" alt="Twilight Finland Logo" style="max-width:180px;height:auto;border-radius:8px;" />
              </div>
              <div style="color:#fff;font-size:26px;font-weight:bold;">TWILIGHT FINLAND</div>
              <div style="color:#f59e0b;font-size:16px;margin-top:8px;">Global Learning Excellence 🌟</div>
            </div>
            
            <!-- Main Content -->
            <div style="padding:35px 25px;background:#fff;">
              <div style="text-align:center;margin-bottom:25px;">
                <h1 style="color:#0b2d6e;margin:0;font-size:28px;font-weight:bold;">🎉 Happy New Year, Dear Students and Parents! 🎉</h1>
              </div>
              
              <div style="text-align:center;margin-bottom:25px;">
                <p style="margin:0;font-size:18px;color:#0b2d6e;font-weight:600;">Welcome to 2026! A brand new chapter filled with exciting possibilities is here.</p>
              </div>
              
              <!-- Students Section -->
              <div style="background:#e0f2fe;padding:25px;border-radius:12px;margin:25px 0;border-left:5px solid #3ba9f4;">
                <h2 style="color:#0b2d6e;margin:0 0 15px 0;font-size:20px;font-weight:bold;">🚀 To our amazing students:</h2>
                <p style="margin:0 0 12px 0;color:#374151;font-size:16px;">This year is a fresh start for you to learn, explore, and grow. We believe in your potential!</p>
                <p style="margin:0 0 12px 0;color:#374151;font-size:16px;">Get ready to challenge your brilliant minds with <strong style="color:#0b2d6e;">Olympiads</strong>, open your world with <strong style="color:#0b2d6e;">international opportunities</strong>, and build the <strong style="color:#0b2d6e;">confidence</strong> to reach for the stars.</p>
                <p style="margin:0 0 12px 0;color:#374151;font-size:16px;">Stay curious, dream big, and never be afraid to try something new. We are here to cheer you on every step of the way! 🚀🌍🏆</p>
              </div>
              
              <!-- Parents Section -->
              <div style="background:#f0f9ff;padding:25px;border-radius:12px;margin:25px 0;border-left:5px solid #10b981;">
                <h2 style="color:#0b2d6e;margin:0 0 15px 0;font-size:20px;font-weight:bold;">🤝 To our wonderful parents:</h2>
                <p style="margin:0 0 12px 0;color:#374151;font-size:16px;">Thank you for trusting us with your child's future. As we begin this new year, we are committed to providing them with true <strong style="color:#0b2d6e;">global exposure</strong> and the best learning experiences.</p>
                <p style="margin:0 0 12px 0;color:#374151;font-size:16px;">Let's continue working together to nurture their talents and help them grow into confident, world-ready citizens. Your partnership is invaluable. 🤝🌱</p>
              </div>
              
              <!-- Closing Message -->
              <div style="background:linear-gradient(135deg, #f59e0b, #f97316);padding:25px;border-radius:12px;margin:25px 0;text-align:center;">
                <p style="margin:0 0 10px 0;font-size:18px;color:#fff;font-weight:600;">May this year bring joy, discovery, and incredible success to every one of you.</p>
                <p style="margin:0;font-size:18px;color:#fff;font-weight:600;">Let's make 2026 a fantastic year of learning together!</p>
              </div>
              
              <div style="text-align:center;margin-top:30px;">
                <p style="margin:0;color:#374151;font-size:16px;">Warmest wishes,</p>
                <p style="margin:5px 0 0 0;color:#0b2d6e;font-size:18px;font-weight:bold;">The Twilight Finland Team ✨</p>
              </div>
            </div>
            
            <!-- Happy New Year Image Section -->
            <div style="background:#fff;padding:30px 20px;text-align:center;border-top:2px solid #f59e0b;">
              <div style="background:linear-gradient(135deg, #f8fafc, #e2e8f0);padding:25px;border-radius:15px;border:3px solid #3ba9f4;box-shadow:0 8px 25px rgba(0,0,0,0.1);">
                <h3 style="color:#0b2d6e;margin:0 0 20px 0;font-size:22px;font-weight:bold;">🎊 Celebrating 2026 Together! 🎊</h3>
                <div style="margin:20px 0;">
                  <img src="cid:happynewyearlogo" alt="Happy New Year 2026 Celebration" style="max-width:100%;height:auto;border-radius:12px;box-shadow:0 4px 15px rgba(0,0,0,0.2);" />
                </div>
                <p style="margin:15px 0 0 0;color:#374151;font-size:16px;font-style:italic;">Here's to a year filled with learning, growth, and endless possibilities!</p>
              </div>
            </div>
            
            <!-- Signature Section -->
            <div style="background:#f9fafb;padding:25px 20px;border-top:3px solid #f59e0b;">
              <div style="text-align:left;">
                <p style="margin:0 0 5px 0;color:#0b2d6e;font-size:12px;">Warm regards,</p>
                <p style="margin:0 0 20px 0;color:#0b2d6e;font-size:12px;font-weight:bold;">Twilight Finland Team</p>
                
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
          `,
        });

        await trackEmailSent(user.id, student.email, 'happy_new_year', emailSubject, {
          studentName: student.studentName || student.name || user.fullname
        });

        results.successful++;
        return { success: true, email: student.email, userId: user.id };
      } catch (error) {
        if (user) {
          await trackEmailFailed(user.id, student.email, 'happy_new_year', emailSubject, error.message);
        }
        results.failed++;
        results.errors.push({ email: student.email, name: student.studentName || student.name || 'Unknown', error: error.message });
        return { success: false, email: student.email, error: error.message };
      }
    });

    await Promise.allSettled(batchPromises);
    const responseMessage = `Bulk Happy New Year email operation completed. ${results.successful} emails sent successfully, ${results.failed} failed, ${results.skipped} skipped.`;
    if (results.failed > 0 || results.skipped > 0) {
      res.status(207).json({ message: responseMessage, results });
    } else {
      res.status(200).json({ message: responseMessage, results });
    }
  } catch (error) {
    console.error('Error in bulk Happy New Year email operation:', error);
    res.status(500).json({ message: 'Failed to process bulk Happy New Year email operation.', results });
  }
});

// ✅ Bulk "Republic Day" email
router.post('/bulk-republic-day', async (req, res) => {
  const { students } = req.body;
  if (!students || !Array.isArray(students) || students.length === 0) {
    return res.status(400).json({ message: 'Students array is required and must contain at least one student.' });
  }

  const results = {
    total: students.length,
    successful: 0,
    failed: 0,
    skipped: 0,
    errors: [],
    skippedEmails: []
  };

  const emailSubject = '🇮🇳 Happy Republic Day! Celebrating India\'s Democratic Values & Global Learning Excellence ✨';

  try {
    const batchPromises = students.map(async (student, index) => {
      let user = null;
      try {
        user = await findUserByEmail(student.email);
        if (!user) {
          results.failed++;
          results.errors.push({ email: student.email, name: student.studentName || student.name || 'Unknown', error: 'User not found with this email address' });
          return { success: false, email: student.email, error: 'User not found' };
        }

        await transporter.sendMail({
          from: `"${COMPANY_NAME}" <${SUPPORT_EMAIL_SENDER}>`,
          to: student.email,
          subject: emailSubject,
          attachments: [
            { filename: 'logo.jpg', path: 'assets/logo/logo.jpg', cid: 'companylogo' },
            { filename: 'RepublicDay.png', path: 'assets/logo/RepublicDay.png', cid: 'republicdaylogo' }
          ],
          html: `
          <div style="max-width:650px;margin:0 auto;font-family:Arial,sans-serif;line-height:1.65;color:#374151;background:#f9fafb;">
            <!-- Header with Company Logo -->
            <div style="background:linear-gradient(135deg, #0b2d6e, #3ba9f4);padding:25px;text-align:center;">
              <div style="margin-bottom:15px;">
                <img src="cid:companylogo" alt="Twilight Finland Logo" style="max-width:180px;height:auto;border-radius:8px;" />
              </div>
              <div style="color:#f59e0b;font-size:16px;margin-top:8px;">Global Learning Excellence 🌟</div>
            </div>
            
            <!-- Main Content -->
            <div style="padding:35px 25px;background:#fff;">
              <div style="text-align:center;margin-bottom:25px;">
                <h1 style="color:#0b2d6e;margin:0;font-size:28px;font-weight:bold;">🇮🇳 Happy Republic Day! 🇮🇳</h1>
              </div>
              
              <div style="text-align:left;margin-bottom:25px;">
                <p style="margin:0 0 15px 0;color:#374151;font-size:16px;">Dear Students, Parents, and Esteemed Partners,</p>
                <p style="margin:0 0 15px 0;color:#374151;font-size:16px;">Warm greetings from Twilight Finland Oy.</p>
              </div>
              
              <!-- Republic Day Message -->
              <div style="background:#fff3cd;padding:25px;border-radius:12px;margin:25px 0;border-left:5px solid #ff6b35;">
                <p style="margin:0 0 15px 0;color:#374151;font-size:16px;">On the proud occasion of India's Republic Day, we extend our heartfelt wishes to all our students, parents, and partners across India. This day stands as a powerful reminder of India's democratic values, unity, and commitment to progress.</p>
              </div>
              
              <!-- Shared Values Section -->
              <div style="background:#e8f5e8;padding:25px;border-radius:12px;margin:25px 0;border-left:5px solid #28a745;">
                <p style="margin:0 0 15px 0;color:#374151;font-size:16px;">At Twilight Finland, we strongly believe in the shared values that connect India and Finland—<strong style="color:#0b2d6e;">quality education</strong>, <strong style="color:#0b2d6e;">innovation</strong>, <strong style="color:#0b2d6e;">equality</strong>, and <strong style="color:#0b2d6e;">future readiness</strong>. Our journey with Indian students and families continues to inspire us, and we remain committed to supporting global learning experiences rooted in trust, excellence, and international collaboration.</p>
              </div>
              
              <!-- Gratitude Section -->
              <div style="background:#f0f9ff;padding:25px;border-radius:12px;margin:25px 0;border-left:5px solid #3ba9f4;">
                <p style="margin:0 0 15px 0;color:#374151;font-size:16px;">We sincerely thank you for being an integral part of the Twilight Finland global learning community. Together, let us continue to empower young minds and build a brighter, more connected future.</p>
              </div>
              
              <!-- Closing Message -->
              <div style="background:linear-gradient(135deg, #ff6b35, #f59e0b);padding:25px;border-radius:12px;margin:25px 0;text-align:center;">
                <p style="margin:0;font-size:18px;color:#fff;font-weight:600;">Wishing you and your families a very Happy Republic Day.</p>
              </div>
            </div>
            
            <!-- Republic Day Image Section -->
            <div style="background:#fff;padding:30px 20px;text-align:center;border-top:2px solid #ff6b35;">
              <div style="background:linear-gradient(135deg, #fff3cd, #ffeaa7);padding:25px;border-radius:15px;border:3px solid #ff6b35;box-shadow:0 8px 25px rgba(0,0,0,0.1);">
                <h3 style="color:#0b2d6e;margin:0 0 20px 0;font-size:22px;font-weight:bold;">🇮🇳 Celebrating India's Republic Day 🇮🇳</h3>
                <div style="margin:20px 0;">
                  <img src="cid:republicdaylogo" alt="Republic Day Celebration" style="max-width:100%;height:auto;border-radius:12px;box-shadow:0 4px 15px rgba(0,0,0,0.2);" />
                </div>
                <p style="margin:15px 0 0 0;color:#374151;font-size:16px;font-style:italic;">Honoring India's democratic values and our shared commitment to excellence in education!</p>
              </div>
            </div>
            
            <!-- Signature Section -->
            <div style="background:#0b2d6e;padding:25px 20px;border-top:3px solid #ff6b35;">
              <div style="text-align:left;">
                <p style="margin:0 0 5px 0;color:#fff;font-size:12px;">Warm regards,</p>
                <p style="margin:0 0 20px 0;color:#fff;font-size:12px;font-weight:bold;">Twilight Finland Oy Team</p>
                
                <div style="color:#374151;font-size:14px;line-height:1.6;">
                  <p style="margin:2px 0;">📧 <a href="mailto:${SUPPORT_EMAIL}" style="color:#fff;text-decoration:none;">${SUPPORT_EMAIL}</a></p>
                  <p style="margin:2px 0;">📞 <a href="tel:${COMPANY_PHONE}" style="color:#fff;text-decoration:none;">${COMPANY_PHONE}</a></p>
                  <p style="margin:2px 0;">🌐 <a href="${COMPANY_WEBSITE}" style="color:#fff;text-decoration:none;">${COMPANY_WEBSITE}</a></p>
                </div>
                
                <div style="margin-top:15px;">
                  <img src="cid:companylogo" alt="Twilight Finland Logo" style="max-width:150px;height:auto;border-radius:5px;" />
                </div>
              </div>
            </div>
            
            <!-- Footer -->
            <div style="background:#0b2d6e;color:#fff;padding:15px;text-align:center;font-size:12px;">
              <p style="margin:0;">&copy; ${new Date().getFullYear()} Twilight Finland. All rights reserved.</p>
            </div>
          </div>
          `,
        });

        await trackEmailSent(user.id, student.email, 'republic_day', emailSubject, {
          studentName: student.studentName || student.name || user.fullname
        });

        results.successful++;
        return { success: true, email: student.email, userId: user.id };
      } catch (error) {
        if (user) {
          await trackEmailFailed(user.id, student.email, 'republic_day', emailSubject, error.message);
        }
        results.failed++;
        results.errors.push({ email: student.email, name: student.studentName || student.name || 'Unknown', error: error.message });
        return { success: false, email: student.email, error: error.message };
      }
    });

    await Promise.allSettled(batchPromises);
    const responseMessage = `Bulk Republic Day email operation completed. ${results.successful} emails sent successfully, ${results.failed} failed, ${results.skipped} skipped.`;
    if (results.failed > 0 || results.skipped > 0) {
      res.status(207).json({ message: responseMessage, results });
    } else {
      res.status(200).json({ message: responseMessage, results });
    }
  } catch (error) {
    console.error('Error in bulk Republic Day email operation:', error);
    res.status(500).json({ message: 'Failed to process bulk Republic Day email operation.', results });
  }
});

module.exports = router;
