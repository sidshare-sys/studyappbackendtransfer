const nodemailer = require("nodemailer");
const fs = require('fs');
const path = require('path');
const { generateReceiptPDF, generateFeeReceiptPDF } = require("../utils/receiptGenerator");

// ✅ Nodemailer transporter using the specified credentials
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "twilightfinland@gmail.com",
    pass: "zmii lkzt fher afjn",
  },
});

/**
 * Send payment receipt PDF via email
 * @param {Object} userData - User information from database
 * @param {Object} paymentData - Payment information from database
 * @returns {Promise<void>}
 */
async function sendReceiptEmail(userData, paymentData) {
  try {
    // Legacy email using orderId-derived number
    const pdfBuffer = await generateReceiptPDF(userData, paymentData);
    const receiptNo = `TF-${paymentData.orderId.slice(-8)}`;
    const amount = (paymentData.amount / 100).toFixed(2);
    
    // Email content
    const emailHTML = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; border-radius: 8px; padding: 20px; background: #ffffff;">
        <div style="text-align: center; margin-bottom: 20px;">
          <img src="cid:companylogo" alt="Twilight Finland Logo" style="max-width: 150px; margin-bottom: 10px;" />
        </div>

        <div style="padding: 15px; background: #f9f9fa; border-radius: 6px; margin-bottom: 20px;">
          <h2 style="color: #0c2340; margin-bottom: 15px;">Payment Successful! 🎉</h2>
          <p style="font-size: 16px; color: #333; margin-bottom: 10px;">
            Dear <strong>${userData.fullname}</strong>,
          </p>
          <p style="font-size: 14px; color: #555; margin-bottom: 15px;">
            Thank you for your payment! Your registration for the Twilight Finland Global Science Quest has been confirmed.
          </p>
        </div>

        <div style="background: #f8f9fa; border-left: 4px solid #007bff; padding: 20px; margin: 20px 0; border-radius: 4px;">
          <h3 style="color: #007bff; margin-top: 0; margin-bottom: 15px;">Payment Details</h3>
          <p style="margin: 8px 0; font-size: 14px;"><strong>Receipt No:</strong> ${receiptNo}</p>
          <p style="margin: 8px 0; font-size: 14px;"><strong>Amount Paid:</strong> ${paymentData.currency} ${amount}</p>
          <p style="margin: 8px 0; font-size: 14px;"><strong>Transaction ID:</strong> ${paymentData.paymentId || paymentData.orderId}</p>
          <p style="margin: 8px 0; font-size: 14px;"><strong>Date:</strong> ${new Date(paymentData.createdAt).toLocaleDateString('en-GB')}</p>
        </div>

        <div style="margin-top: 20px;">
          <p style="font-size: 14px; color: #555;">
            Please find your official receipt attached to this email. Keep this receipt for your records.
          </p>
          <p style="font-size: 14px; color: #555;">
            You can now access your exam materials and participate in the Global Science Quest.
          </p>
          <p style="font-size: 14px; color: #555;">
            If you have any questions, feel free to contact our support team at info@twilightfinland.eu
          </p>
        </div>

        <p style="margin-top: 30px; font-size: 13px; color: #999; text-align: center;">
          This email was sent by <a href="https://twilightfinland.eu" style="color: #2c3e50; text-decoration: none;">twilightfinland.eu</a>
        </p>
      </div>
    `;

    // Send email with PDF attachment
    await transporter.sendMail({
      from: `"Twilight Finland" <customstudy001@gmail.com>`,
      to: userData.email,
      subject: `Payment Receipt - Twilight Finland Global Science Quest (${receiptNo})`,
      html: emailHTML,
      attachments: [
        {
          filename: "logo.jpg",
          path: "assets/logo/logo.jpg",
          cid: "companylogo",
        },
        {
          filename: `Receipt_${receiptNo}.pdf`,
          content: pdfBuffer,
          contentType: 'application/pdf'
        }
      ],
    });

    console.log(`✅ Receipt email sent successfully to: ${userData.email}`);
    
  } catch (error) {
    console.error("❌ Receipt email sending failed:", error.message);
    throw error;
  }
}

async function sendFeeReceiptEmail(user, receipt) {
  const amount = Number(receipt.amount).toFixed(2);
  const emailHTML = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; border-radius: 8px; padding: 20px; background: #ffffff;">
        <div style="text-align: center; margin-bottom: 20px;">
          <img src="cid:companylogo" alt="Twilight Finland Logo" style="max-width: 150px; margin-bottom: 10px;" />
        </div>
        <div style="padding: 15px; background: #f9f9fa; border-radius: 6px; margin-bottom: 20px;">
          <h2 style="color: #0c2340; margin-bottom: 15px;">Payment Successful</h2>
          <p style="font-size: 16px; color: #333; margin-bottom: 10px;">Dear <strong>${user.fullname}</strong>,</p>
        </div>
        <div style="background: #f8f9fa; border-left: 4px solid #007bff; padding: 20px; margin: 20px 0; border-radius: 4px;">
          <h3 style="color: #007bff; margin-top: 0; margin-bottom: 15px;">Payment Details</h3>
          <p style="margin: 8px 0; font-size: 14px;"><strong>Receipt No:</strong> ${receipt.receiptNumber}</p>
          <p style="margin: 8px 0; font-size: 14px;"><strong>Amount Paid:</strong> ${receipt.currency} ${amount}</p>
          <p style="margin: 8px 0; font-size: 14px;"><strong>Transaction:</strong> ${receipt.transactionDetails || ''}</p>
        </div>
      </div>`;

  const attachments = [
    {
      filename: "logo.jpg",
      path: "assets/logo/logo.jpg",
      cid: "companylogo",
    }
  ];

  if (receipt.receiptPdfPath && fs.existsSync(receipt.receiptPdfPath)) {
    attachments.push({ filename: path.basename(receipt.receiptPdfPath), path: receipt.receiptPdfPath });
  }

  await transporter.sendMail({
    from: `"Twilight Finland" <customstudy001@gmail.com>`,
    to: user.email,
    subject: `Payment Receipt - Twilight Finland (${receipt.receiptNumber})`,
    html: emailHTML,
    attachments
  });
}

module.exports = { sendReceiptEmail, sendFeeReceiptEmail };
