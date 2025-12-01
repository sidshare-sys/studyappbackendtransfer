const {
  GraphQLString,
  GraphQLInt,
  GraphQLObjectType,
  GraphQLNonNull,
} = require("graphql");
const MessageType = require("../types/MessageType");
const razorpay = require("../../utils/razorpay");
const crypto = require("crypto");
const { Payment, User, FeeReceipt, Country, CountryAdminData, sequelize } = require("../models");
const { sendFeeReceiptEmail } = require("../../mailer/receiptMailer");
const { generateFeeReceiptPDF } = require("../../utils/receiptGenerator");

const CreateOrder = {
  type: new GraphQLObjectType({
    name: "OrderResponse",
    fields: {
      success: { type: GraphQLString },
      key:{type:GraphQLString},
      orderId: { type: GraphQLString },
      amount: { type: GraphQLInt },
      currency: { type: GraphQLString },
    },
  }),
  args: {
    userId: { type: new GraphQLNonNull(GraphQLInt) },
    amount: { type: new GraphQLNonNull(GraphQLInt) },
    currency: { type: GraphQLString },
    receipt: { type: GraphQLString },
  },
  async resolve(
    _,
    { userId, amount, currency = "INR", receipt = "receipt#1" }
  ) {
    try {
      
     const options = {
  amount: amount * 100,
  currency,
  receipt,
};

      const order = await razorpay.orders.create(options);

      await Payment.create({
        userId,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
        status: "created", // default until payment is verified
      });

     return {
  success: "true",
  key: process.env.RAZORPAY_KEY_ID,
  orderId: order.id,
  amount: order.amount / 100, 
  currency: order.currency,
};

    } catch (error) {
      console.error("Razorpay Order Error:", error);
      return { success: "false", message: "Failed to create order" };
    }
  },
};

// const VerifyPayment = {
//   type: MessageType,
//   args: {
//     orderId: { type: new GraphQLNonNull(GraphQLString) },
//     paymentId: { type: new GraphQLNonNull(GraphQLString) },
//     signature: { type: new GraphQLNonNull(GraphQLString) },
//   },
//   async resolve(_, { orderId, paymentId, signature }) {
//     const body = orderId + "|" + paymentId;
//     const expectedSignature = crypto
//       .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
//       .update(body.toString())
//       .digest("hex");

//     if (expectedSignature === signature) {

//       await Payment.update(
//         { paymentId, signature, status: "paid" },
//         { where: { orderId } }
//       );

//       return { success: true, message: "Payment verified successfully" };
//     } else {

//       await Payment.update(
//         { status: "failed" },
//         { where: { orderId } }
//       );

//       return { success: false, message: "Payment verification failed" };
//     }
//   },
// };

const VerifyPayment = {
  type: MessageType,
  args: {
    orderId: { type: new GraphQLNonNull(GraphQLString) },
    paymentId: { type: new GraphQLNonNull(GraphQLString) },
    signature: { type: new GraphQLNonNull(GraphQLString) },
  },
  async resolve(_, { orderId, paymentId, signature }) {
    try {
      const body = orderId + "|" + paymentId;
      const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest("hex");

      if (expectedSignature === signature) {
        // ✅ Update payment record
        const payment = await Payment.findOne({ where: { orderId } });
        if (!payment) {
          return { success: false, message: "Payment record not found" };
        }

        payment.paymentId = paymentId;
        payment.signature = signature;
        payment.status = "paid";
        await payment.save();

        // ✅ Update related user as paid
        await User.update({ isPaid: true }, { where: { id: payment.userId } });

        // ✅ Send receipt email (non-blocking)
        try {
          const user = await User.findByPk(payment.userId);
          if (user) {
            const t = await sequelize.transaction();
            try {
              let receipt = await FeeReceipt.findOne({ where: { userId: user.id }, transaction: t });
              let receiptNumber = receipt?.receiptNumber;
              if (!receiptNumber) {
                const last = await FeeReceipt.findOne({ order: [["id", "DESC"]], transaction: t });
                if (!last || !last.receiptNumber) receiptNumber = 'TF000001';
                else {
                  const m = String(last.receiptNumber).match(/^TF(\d{6,})$/);
                  const next = m ? String(parseInt(m[1], 10) + 1).padStart(6, '0') : '000001';
                  receiptNumber = `TF${next}`;
                }
              }

              const c = await Country.findOne({ where: { name: user.country }, transaction: t });
              const adminRow = c ? await CountryAdminData.findOne({ where: { countryId: c.id }, transaction: t }) : null;
              const adminData = {
                countryName: user.country,
                blLabel: adminRow?.blLabel || 'B.L. No:',
                blValue: adminRow?.blValue || (user.country === 'Tanzania' ? '20000102841' : ''),
                tinLabel: adminRow?.tinLabel || (user.country ? `TIN Number (${user.country})` : 'TIN Number'),
                tinValue: adminRow?.tinValue || (user.country === 'Tanzania' ? '190321045' : ''),
                businessIdLabel: adminRow?.businessIdLabel || '(Finland)',
                businessIdValue: adminRow?.businessIdValue || '3531516-8'
              };

              const amount = (payment.amount || 0) / 100;
              const currency = payment.currency || 'INR';

              const { filePath } = await generateFeeReceiptPDF({
                user,
                details: {
                  receiptNumber,
                  amount,
                  currency,
                  paymentMode: 'online',
                  transactionDetails: payment.paymentId || payment.orderId,
                  examPackageName: 'Twilight Finland Global Science Quest',
                  date: payment.createdAt
                },
                adminData
              });

              if (receipt) {
                await receipt.update({ amount, currency, paymentMode: 'online', transactionDetails: payment.paymentId || payment.orderId, receiptPdfPath: filePath }, { transaction: t });
              } else {
                receipt = await FeeReceipt.create({ userId: user.id, receiptNumber, amount, currency, paymentMode: 'online', transactionDetails: payment.paymentId || payment.orderId, receiptPdfPath: filePath }, { transaction: t });
              }
              if (!user.receiptNumber) await user.update({ receiptNumber }, { transaction: t });
              await t.commit();

              try {
                await sendFeeReceiptEmail(user, receipt.toJSON());
                console.log(`✅ Receipt email sent to: ${user.email}`);
              } catch (mailErr) {
                console.error('❌ Receipt email failed:', mailErr.message);
              }
            } catch (genErr) {
              await t.rollback();
              console.error('❌ Receipt generation failed:', genErr.message);
            }
          }
        } catch (emailError) {
          console.error("❌ Receipt handling failed:", emailError.message);
        }

        return {
          success: true,
          message: "Payment verified successfully, user activated ✅",
        };
      } else {
        // ❌ Mark as failed
        await Payment.update({ status: "failed" }, { where: { orderId } });

        return { success: false, message: "Payment verification failed ❌" };
      }
    } catch (err) {
      console.error("VerifyPayment error:", err);
      return { success: false, message: "Server error: " + err.message };
    }
  },
};

module.exports = {
  CreateOrder,
  VerifyPayment,
};
