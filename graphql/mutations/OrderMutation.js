const {
  GraphQLString,
  GraphQLInt,
  GraphQLObjectType,
  GraphQLNonNull,
} = require("graphql");
const MessageType = require("../types/MessageType");
const razorpay = require("../../utils/razorpay");
const crypto = require("crypto");
const { Payment,User } = require("../models");
const { sendReceiptEmail } = require("../../mailer/receiptMailer");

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
            await sendReceiptEmail(user, payment);
            console.log(`✅ Receipt email sent to: ${user.email}`);
          }
        } catch (emailError) {
          console.error("❌ Receipt email failed:", emailError.message);
          // Don't fail the payment verification if email fails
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
