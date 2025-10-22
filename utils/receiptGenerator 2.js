const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

/**
 * Generate PDF receipt for successful payment
 * @param {Object} userData - User information from database
 * @param {Object} paymentData - Payment information from database
 * @returns {Promise<Buffer>} - PDF buffer
 */
async function generateReceiptPDF(userData, paymentData) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const buffers = [];

      // Collect PDF data
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        resolve(pdfData);
      });

      // Header with logo space
      doc.fontSize(24)
         .fillColor('#0c2340')
         .text('RECEIPT', 50, 50, { align: 'center' });

      // Add logo if exists
      const logoPath = path.join(__dirname, '../assets/logo/logo.jpg');
      if (fs.existsSync(logoPath)) {
        doc.image(logoPath, 450, 40, { width: 100 });
      }

      // Receipt details
      const receiptNo = `TF-${paymentData.orderId.slice(-8)}`;
      const orderDate = new Date(paymentData.createdAt).toLocaleDateString('en-GB');

      doc.fontSize(12)
         .fillColor('#000')
         .text(`RECEIPT NO: ${receiptNo}`, 50, 100)
         .text(`Order Date: ${orderDate}`, 50, 120);

      // Purchased By Section
      doc.fontSize(16)
         .fillColor('#0c2340')
         .text('Purchased By', 50, 160);

      doc.fontSize(12)
         .fillColor('#000')
         .text(`Name: ${userData.fullname}`, 50, 190)
         .text(`Grade: ${userData.class}`, 50, 210)
         .text(`School Name: ${userData.country} School`, 50, 230); // Using country as placeholder

      // Payment Details Section
      doc.fontSize(16)
         .fillColor('#0c2340')
         .text('Payment Details', 50, 270);

      doc.fontSize(12)
         .fillColor('#000')
         .text(`Transaction Reference No.: ${paymentData.paymentId || paymentData.orderId}`, 50, 300)
         .text(`Amount Paid: ${paymentData.currency} ${(paymentData.amount / 100).toFixed(2)}`, 50, 320)
         .text(`Payment Mode: Online Payment`, 50, 340);

      // Table Header
      doc.fontSize(14)
         .fillColor('#0c2340')
         .text('Description', 50, 380)
         .text('Quantity', 400, 380);

      // Table Content
      doc.fontSize(12)
         .fillColor('#000')
         .text('Twilight Finland Global Science Quest', 50, 410)
         .text('1', 400, 410);

      // Footer Note
      doc.fontSize(10)
         .fillColor('#666')
         .text('*This is to acknowledge that the above student has successfully registered for the Twilight Finland Olympiad Exam. For any inquiries, kindly contact us via mail - info@twilightfinland.eu*', 
               50, 480, { width: 500, align: 'center' });

      // Company Footer
      doc.fontSize(8)
         .fillColor('#999')
         .text(`© ${new Date().getFullYear()} Twilight Finland`, 50, 550, { align: 'center' });

      doc.end();

    } catch (error) {
      reject(error);
    }
  });
}

module.exports = { generateReceiptPDF };