const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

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
         .text(`School Name: ${userData.country} School`, 50, 230);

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

async function generateFeeReceiptPDF({ user, details, adminData }) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const buffers = [];

      const toProperCase = (s) => {
        if (!s) return '';
        return String(s)
          .split(' ')
          .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
          .join(' ');
      };

      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        try {
          const baseDir = path.join(__dirname, '../assets/feereceipt');
          if (!fs.existsSync(baseDir)) {
            fs.mkdirSync(baseDir, { recursive: true });
          }
          const safeNumber = (details.receiptNumber || 'TF000000').replace(/[^A-Z0-9]/g, '');
          const filePath = path.join(baseDir, `Receipt_${safeNumber}.pdf`);
          fs.writeFileSync(filePath, pdfData);
          resolve({ buffer: pdfData, filePath });
        } catch (writeErr) {
          reject(writeErr);
        }
      });

      doc.fontSize(24)
         .fillColor('#0b2d6e')
         .text('RECEIPT', 50, 40, { align: 'center' });

      // Logo
      const logoPath = path.join(__dirname, '../assets/logo/logo.jpg');
      if (fs.existsSync(logoPath)) {
        const pageWidth = doc.page && doc.page.width ? doc.page.width : 595;
        const marginRight = doc.page && doc.page.margins && doc.page.margins.right ? doc.page.margins.right : 50;
        const logoWidth = 80;
        const logoX = pageWidth - marginRight - logoWidth;
        doc.image(logoPath, logoX, 30, { width: logoWidth });
      }

      doc.fontSize(12).fillColor('#000').font('Helvetica-Bold');
      doc.text(`Receipt No: ${details.receiptNumber}`, 50, 100);
      const metaDate = details && details.date ? new Date(details.date).toLocaleDateString('en-GB') : new Date().toLocaleDateString('en-GB');
      doc.text(`Date: ${metaDate}`, 50, 118);
      doc.font('Helvetica');

      // Purchased By
      doc.moveDown(1.5);
      doc.fontSize(16).fillColor('#0b2d6e').text('Purchased By');
      doc.fontSize(12).fillColor('#000');
      doc.text(`Name: ${toProperCase(user.fullname)}`);
      doc.text(`Grade: ${user.class || ''}`);
      const schoolName = user.school?.name || '';
      doc.text(`School Name: ${schoolName}`);

      // Payment Details
      doc.moveDown(1);
      doc.fontSize(16).fillColor('#0b2d6e').text('Payment Details');
      doc.fontSize(12).fillColor('#000');
      if (details.paymentMode === 'online') {
        doc.text(`Payment Transaction Details: ${details.transactionDetails || ''}`);
      }
      doc.text(`Amount Paid: ${details.currency} ${Number(details.amount).toFixed(2)}`);
      doc.text(`Payment Mode: ${toProperCase(details.paymentMode)}`);

      doc.moveDown(1);
      doc.fontSize(16).fillColor('#0b2d6e').text('Description');
      doc.fontSize(12).fillColor('#000').text(`${details.examPackageName || 'Twilight Finland Global Science Quest'}`);
      doc.moveDown(0.5);
      doc.fontSize(16).fillColor('#0b2d6e').text('Quantity');
      doc.fontSize(12).fillColor('#000').text('1');

      doc.moveDown(1.5);
      doc.fontSize(16).fillColor('#0b2d6e').text('Country Admin Data');
      doc.fontSize(12).fillColor('#000');
      const name = adminData?.countryName || '';
      const blLabel = adminData?.blLabel || 'B.L. No:';
      const blValue = adminData?.blValue || '';
      const tinLabel = adminData?.tinLabel || (name ? `TIN Number (${name})` : 'TIN Number');
      const tinValue = adminData?.tinValue || '';
      const businessLabel = adminData?.businessIdLabel || 'Business ID';
      const businessValue = adminData?.businessIdValue || '3531516-8 (Finland)';

      const addLine = (label, value) => {
        const cleanLabel = (label || '').trim();
        doc.font('Helvetica-Bold').text(`${cleanLabel} - `, { continued: true });
        doc.font('Helvetica').text(value || '');
      };

      addLine(blLabel, blValue);
      addLine(tinLabel, tinValue);
      addLine(businessLabel, businessValue);

      // Acknowledgment line
      doc.moveDown(1.5);
      doc.fontSize(10).fillColor('#555');
      doc.text('*This is to acknowledge that the above student has successfully registered for the Twilight Finland Olympiad Exam. For any inquiries, kindly contact us via mail - info@twilightfinland.eu*', { align: 'center' });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = { generateReceiptPDF, generateFeeReceiptPDF };
