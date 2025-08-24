const { GraphQLString, GraphQLNonNull } = require("graphql");
const UserType = require("../types/UserType");
const MessageType = require("../types/MessageType");
const User = require("../models/User");
const PendingUser = require("../models/PendingUser");
const {
  hashPassword,
  comparePassword,
  generateToken,
} = require("../../utils/auth");
const { sendEmailOtp } = require("../../utils/otp");
const Register = {
  type: MessageType,
  args: {
    fullname: { type: GraphQLString },
    email: { type: GraphQLString },
    mobile: { type: GraphQLString },
    password: { type: GraphQLString },
    dob: { type: GraphQLString },
    gender: { type: GraphQLString },
    class: { type: GraphQLString },
    Country: { type: GraphQLString },
  },
  async resolve(
    _,
    {
      fullname,
      email,
      mobile,
      password,
      dob,
      gender,
      class: userClass,
      Country,
    }
  ) {
    if (
      !fullname ||
      !email ||
      !mobile ||
      !password ||
      !dob ||
      !gender ||
      !userClass
    ) {
      return { message: "All fields are required" };
    }

    const existingUser = await User.findOne({ where: { mobile } });
    if (existingUser) {
      return { message: "Mobile already registered", mobile };
    }

    const emailOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const mobileOtp = Math.floor(100000 + Math.random() * 900000).toString();
    await PendingUser.destroy({
      where: { email, mobile },
    });

    // save in temp table
    await PendingUser.create({
      fullname,
      email,
      mobile,
      password,
      dob,
      gender,
      class: userClass,
      emailOtp,
      mobileOtp,
      isVerified: false,
      Country,
    });

    await sendEmailOtp(email, emailOtp);
    // await sendSmsOtp(mobile, mobileOtp);

    return { message: "OTP sent to your email and mobile" };
  },
};
const Login = {
  type: GraphQLString,
  args: {
    email: { type: GraphQLString },
    mobile: { type: GraphQLString },
    password: { type: GraphQLString },
  },
  async resolve(_, { email, mobile, password }) {
    const user = await User.findOne({ where: email ? { email } : { mobile } });
    if (!user) throw new Error("User not found");

    const isValid = await comparePassword(password, user.password);
    if (!isValid) throw new Error("Invalid credentials");

    return generateToken(user);
  },
};

const VerifyOtp = {
  type: UserType,
  args: {
    email: { type: new GraphQLNonNull(GraphQLString) },
    mobile: { type: new GraphQLNonNull(GraphQLString) },
    emailOtp: { type: new GraphQLNonNull(GraphQLString) },
    mobileOtp: { type: new GraphQLNonNull(GraphQLString) },
  },
  async resolve(_, { email, mobile, emailOtp, mobileOtp }) {
    const pending = await PendingUser.findOne({ where: { email, mobile } });
    if (!pending) throw new Error("No pending registration found");

    if (pending.emailOtp !== emailOtp) {
      throw new Error("Invalid OTPs");
    }

    const hashed = await hashPassword(pending.password);

    const user = await User.create({
      fullname: pending.fullname,
      email: pending.email,
      mobile: pending.mobile,
      password: hashed,
      dob: pending.dob,
      gender: pending.gender,
      class: pending.class,
    });

    await pending.destroy();

    return user;
  },
};

module.exports = { Register, Login, VerifyOtp };
