const express = require("express");
const nodemailer = require("nodemailer");
const { EmailTracking, User } = require("../graphql/models");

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
    user: SUPPORT_EMAIL_SENDER,
    pass: "zmii lkzt fher afjn", // Use environment variable for security
  },
});

// ✅ Email tracking helper functions
const trackEmailSent = async (userId, email, emailType, subject, metadata = null) => {
  try {
    await EmailTracking.create({
      userId,
      email,
      emailType,
      subject,
      status: 'sent',
      sentAt: new Date(),
      metadata
    });
  } catch (error) {
    console.error('Error tracking email:', error);
  }
};

const trackEmailFailed = async (userId, email, emailType, subject, errorMessage, metadata = null) => {
  try {
    await EmailTracking.create({
      userId,
      email,
      emailType,
      subject,
      status: 'failed',
      sentAt: new Date(),
      errorMessage,
      metadata
    });
  } catch (error) {
    console.error('Error tracking failed email:', error);
  }
};

const hasUserReceivedEmail = async (userId, emailType) => {
  try {
    return await EmailTracking.hasUserReceivedEmail(userId, emailType);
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
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.sendStatus(200);
});

router.options("/bulk-applink", (req, res) => {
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
  // Set CORS headers
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  
  const { students, appDownloadLink = "https://play.google.com/store/apps/details?id=com.twilightfinland.twilightx", allowDuplicate = false } = req.body;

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

module.exports = router;