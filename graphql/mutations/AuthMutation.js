const { GraphQLString, GraphQLNonNull ,GraphQLInt,GraphQLObjectType,GraphQLBoolean} = require("graphql");
const UserType = require("../types/UserType");
const MessageType = require("../types/MessageType");
const {User} = require("../models");

const {
  hashPassword,
  comparePassword,
  generateToken,
} = require("../../utils/auth");
const { sendEmailOtp } = require("../../utils/otp");
const Register = {
  type: MessageType,
  args: {
    fullname: { type: GraphQLString, description: "Full name of the user" },
email: { type: GraphQLString, description: "Valid email address (example: user@example.com)" },
mobile: { type: GraphQLString, description: "Mobile number (example:  9876543210)" },
password: { type: GraphQLString, description: "Password (will be hashed after verification)" },
dob: { type: GraphQLString, description: "Date of Birth in format DD-MM-YYYY" },
gender: { type: GraphQLString, description: "Gender: male | female | other" },
class: { type: GraphQLString, description: "Class of student (1 to 10)" },
country: { type: GraphQLString, description: "Country name (default: India)" },

  },
  async resolve(_, { fullname, email, mobile, password, dob, gender, class: userClass, country }) {
    if (!fullname || !email || !mobile || !password || !dob || !gender || !userClass) {
      return { success: false, message: "All fields are required" };
    }

    const existingUser = await User.findOne({ where: { mobile } });
    if (existingUser) {
      return { success: false, message: "Mobile already registered" };
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await User.create({
      fullname,
      email,
      mobile,
      password, // hash after OTP verified
      dob,
      gender,
      class: userClass,
      country,
      otp,
      isVerified: false,
    });

    await sendEmailOtp(email, otp);
    // await sendSmsOtp(mobile, otp);

    return { success: true, message: "OTP sent to your email and mobile" };
  },
};
const ForgotPassword = {
  type: MessageType,
  args: {
    email: { type: GraphQLString },
    mobile: { type: GraphQLString },
  },
  async resolve(_, { email, mobile }) {
    const user = await User.findOne({ where: email ? { email } : { mobile } });
    if (!user) return { success: false, message: "User not found" };

    // generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    await user.save();

    // send OTP
    await sendEmailOtp(user.email, otp);
    // await sendSmsOtp(user.mobile, otp);

    return { success: true, message: "OTP sent to your email/mobile" };
  },
};
const ResetPassword = {
  type: MessageType,
  args: {
    email: { type: GraphQLString },
    mobile: { type: GraphQLString },
    otp: { type: new GraphQLNonNull(GraphQLString) },
    newPassword: { type: new GraphQLNonNull(GraphQLString) },
  },
  async resolve(_, { email, mobile, otp, newPassword }) {
    const user = await User.findOne({ where: email ? { email } : { mobile } });
    if (!user) return { success: false, message: "User not found" };

    if (user.otp !== otp) {
      return { success: false, message: "Invalid OTP" };
    }

    user.password = await hashPassword(newPassword);
    user.otp = null;
    await user.save();

    return { success: true, message: "Password reset successful" };
  },
};


const Login = {
  type: new GraphQLObjectType({
    name: "LoginResponse",
    fields: {
      success: { type: GraphQLBoolean },
      message: { type: GraphQLString },
      token: { type: GraphQLString },
      isVerified: { type: GraphQLBoolean },
    },
  }),
  args: {
    email: { type: GraphQLString },
    mobile: { type: GraphQLString },
    password: { type: GraphQLString },
  },
  async resolve(_, { email, mobile, password }) {
    const user = await User.findOne({ where: email ? { email } : { mobile } });
    if (!user) return { success: false, message: "User not found", isVerified: false };

    const isValid = await comparePassword(password, user.password);
    if (!isValid) return { success: false, message: "Invalid credentials", isVerified: false };

    // if user not verified → resend OTP automatically
    if (!user.isVerified) {
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      user.otp = otp;
      await user.save();

      await sendEmailOtp(user.email, otp);
      // await sendSmsOtp(user.mobile, otp);

      return {
        success: false,
        message: "Account not verified. OTP resent to email and mobile.",
        isVerified: false,
      };
    }

    // if verified → allow login
    const token = generateToken(user);
    return { success: true, message: "Login successful", token:token, isVerified: true };
  },
};


const VerifyOtp = {
  type: MessageType,
  args: {
    email: { type: new GraphQLNonNull(GraphQLString) },
    mobile: { type: new GraphQLNonNull(GraphQLString) },
    otp: { type: new GraphQLNonNull(GraphQLString) },
  },
  async resolve(_, { email, mobile, otp }) {
    const user = await User.findOne({ where: { email, mobile } });
    if (!user) return { success: false, message: "User not found" };

    if (user.isVerified) {
      return { success: true, message: "User already verified" };
    }

    if (user.otp !== otp) {
      return { success: false, message: "Invalid OTP" };
    }

  
    user.password = await hashPassword(user.password);
    user.isVerified = true;
    user.otp = null; 
    await user.save();

    return { success: true, message: "User verified successfully" };
  },
};
module.exports = { Register, Login, VerifyOtp ,ForgotPassword,ResetPassword };
