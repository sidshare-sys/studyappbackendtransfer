const {
  GraphQLObjectType,
  GraphQLBoolean,
  GraphQLString,
  GraphQLInt,
  GraphQLFloat,
  GraphQLNonNull,
  GraphQLList
} = require('graphql');
const { User, Payment, FeeReceipt, Country, CountryAdminData, ExamPackage, ExamPackageCountry, Sequelize, sequelize } = require('../models');
const { generateFeeReceiptPDF } = require('../../utils/receiptGenerator');
const path = require('path');
const fs = require('fs');

const AdminLineType = new GraphQLObjectType({
  name: 'AdminDataLine',
  fields: {
    label: { type: GraphQLString },
    value: { type: GraphQLString }
  }
});

const FeeReceiptFullResponseType = new GraphQLObjectType({
  name: 'FeeReceiptFullResponse',
  fields: {
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    receiptNumber: { type: GraphQLString },
    url: { type: GraphQLString },
    date: { type: GraphQLString },
    studentName: { type: GraphQLString },
    grade: { type: GraphQLString },
    schoolName: { type: GraphQLString },
    transactionDetails: { type: GraphQLString },
    amountPaid: { type: GraphQLFloat },
    currency: { type: GraphQLString },
    paymentMode: { type: GraphQLString },
    description: { type: GraphQLString },
    quantity: { type: GraphQLInt },
    ackLine: { type: GraphQLString },
    adminData: { type: new GraphQLList(AdminLineType) }
  }
});

function properCase(s) {
  if (!s) return '';
  return String(s).split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
}

async function computeExamPackageNameForUser(user, t) {
  try {
    const country = await Country.findOne({ where: { name: user.country } , transaction: t});
    if (!country) return null;
    const userClass = user.class;
    const pkgs = await ExamPackage.findAll({
      where: Sequelize.where(
        Sequelize.fn(
          'JSON_CONTAINS',
          Sequelize.col('applicableGrades'),
          JSON.stringify([userClass])
        ),
        1
      ),
      include: [{
        model: ExamPackageCountry,
        as: 'countries',
        required: true,
        where: { countryId: country.id, isActive: true }
      }],
      transaction: t
    });
    if (!pkgs || pkgs.length === 0) return null;
    return pkgs[0].name;
  } catch (_) {
    return null;
  }
}

const GetFeeReceiptByStudent = {
  type: FeeReceiptFullResponseType,
  args: {
    studentId: { type: new GraphQLNonNull(GraphQLInt) }
  },
  async resolve(_, { studentId }) {
    const t = await sequelize.transaction();
    try {
      const user = await User.findByPk(studentId, { include: ['school'], transaction: t });
      if (!user) {
        await t.rollback();
        return { success: false, message: 'User not found' };
      }

      let receipt = await FeeReceipt.findOne({ where: { userId: user.id }, transaction: t });
      let filePath = receipt?.receiptPdfPath || null;
      let receiptNumber = receipt?.receiptNumber || null;

      let amount = receipt?.amount;
      let currency = receipt?.currency;
      let paymentMode = receipt?.paymentMode;
      let transactionDetails = receipt?.transactionDetails;
      let description = receipt?.examPackageName;

      const paid = await Payment.findOne({ where: { userId: user.id, status: 'paid' }, order: [['createdAt', 'DESC']], transaction: t });

      const c = await Country.findOne({ where: { name: user.country }, transaction: t });
      const adminRow = c ? await CountryAdminData.findOne({ where: { countryId: c.id }, transaction: t }) : null;
      const adminDataObj = {
        countryName: user.country,
        blLabel: adminRow?.blLabel || 'B.L. No:',
        blValue: adminRow?.blValue || (user.country === 'Tanzania' ? '20000102841' : ''),
        tinLabel: adminRow?.tinLabel || (user.country ? `TIN Number (${user.country})` : 'TIN Number'),
        tinValue: adminRow?.tinValue || (user.country === 'Tanzania' ? '190321045' : ''),
        businessIdLabel: adminRow?.businessIdLabel || 'Business ID',
        businessIdValue: adminRow?.businessIdValue || '3531516-8 (Finland)'
      };

      if (paid) {
        amount = (paid.amount || 0) / 100;
        currency = paid.currency || 'INR';
        paymentMode = 'online';
        transactionDetails = paid.paymentId || paid.orderId || '';
      } else {
        const cu = c?.currency;
        amount = typeof c?.price === 'number' ? c.price : 0;
        currency = typeof cu === 'string' ? cu : (cu && (cu.code || cu.name)) || 'INR';
        paymentMode = 'offline';
        transactionDetails = '';
      }

      if (!description) {
        description = await computeExamPackageNameForUser(user, t) || 'Twilight Finland Global Science Quest';
      }

      if (!receiptNumber) {
        const last = await FeeReceipt.findOne({ order: [['id', 'DESC']], transaction: t });
        if (!last || !last.receiptNumber) receiptNumber = 'TF000001';
        else {
          const m = String(last.receiptNumber).match(/^TF(\d{6,})$/);
          const next = m ? String(parseInt(m[1], 10) + 1).padStart(6, '0') : '000001';
          receiptNumber = `TF${next}`;
        }
      }

      const safeNumber = String(receiptNumber).replace(/[^A-Z0-9]/g, '');
      const expectedPath = path.join(__dirname, '../../assets/feereceipt', `Receipt_${safeNumber}.pdf`);
      if (fs.existsSync(expectedPath)) {
        try { fs.unlinkSync(expectedPath); } catch (_) {}
      }

      const gen = await generateFeeReceiptPDF({
        user,
        details: { receiptNumber, amount, currency, paymentMode, transactionDetails, examPackageName: description, date: paid ? paid.createdAt : (receipt ? receipt.createdAt : new Date()) },
        adminData: adminDataObj
      });
      filePath = gen.filePath;

      if (receipt) {
        await receipt.update({ amount, currency, paymentMode, transactionDetails, examPackageName: description, receiptPdfPath: filePath }, { transaction: t });
      } else {
        receipt = await FeeReceipt.create({ userId: user.id, receiptNumber, amount, currency, paymentMode, transactionDetails, examPackageName: description, receiptPdfPath: filePath }, { transaction: t });
        if (!user.receiptNumber) await user.update({ receiptNumber }, { transaction: t });
      }

      const url = filePath ? `/assets/feereceipt/${path.basename(filePath)}` : null;
      const adminDataLines = [];
      const blLabel = adminRow?.blLabel || 'B.L. No:';
      const blValue = adminRow?.blValue || '';
      const tinLabel = adminRow?.tinLabel || (user.country ? `TIN Number (${user.country})` : 'TIN Number');
      const tinValue = adminRow?.tinValue || '';
      const businessLabel = adminRow?.businessIdLabel || 'Business ID';
      const businessValue = adminRow?.businessIdValue || '3531516-8 (Finland)';
      adminDataLines.push({ label: blLabel, value: blValue });
      adminDataLines.push({ label: tinLabel, value: tinValue });
      adminDataLines.push({ label: businessLabel, value: businessValue });

      await t.commit();
      return {
        success: true,
        message: 'Receipt ready',
        receiptNumber: receipt.receiptNumber,
        url,
        date: (paid ? new Date(paid.createdAt) : new Date(receipt.createdAt)).toLocaleDateString('en-GB'),
        studentName: properCase(user.fullname),
        grade: String(user.class || ''),
        schoolName: user.school?.name || '',
        transactionDetails: transactionDetails || '',
        amountPaid: Number(amount || 0),
        currency: currency || '',
        paymentMode,
        description: description || 'Twilight Finland Global Science Quest',
        quantity: 1,
        ackLine: 'This is to acknowledge that the above student has successfully registered for the Twilight Finland Olympiad Exam. For any inquiries, kindly contact us via mail - info@twilightfinland.eu',
        adminData: adminDataLines
      };
    } catch (error) {
      await t.rollback();
      return { success: false, message: error.message };
    }
  }
};

module.exports = { GetFeeReceiptByStudent };
