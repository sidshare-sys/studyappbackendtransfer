const { GraphQLString, GraphQLNonNull ,GraphQLInt,GraphQLObjectType,GraphQLBoolean} = require("graphql");
const UserType = require("../types/UserType");
const MessageType = require("../types/MessageType");
const {User} = require("../models");
const moment = require("moment");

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
      return { success: false, message: "All fields are required." };
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return { success: false, message: "This email is already used. Try another one 📧." };
    }
    const formattedDob = moment(dob, "DD-MM-YYYY").format("YYYY-MM-DD");


    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await User.create({
      fullname,
      email,
      mobile,
      password, // hash after OTP verified
      dob:formattedDob,
      gender,
      class: userClass,
      country,
      otp,
      isVerified: false,
    });

    await sendEmailOtp(email, otp, "register");

    // await sendSmsOtp(mobile, otp);

    return { success: true, message: "OTP sent to your email." };
  },
};
const ForgotPassword = {
  type: MessageType,
  args: {
    email: { type:new GraphQLNonNull(GraphQLString) },
    
  },
  async resolve(_, { email }) {
  
     const user = await User.findOne({ where: { email } });
    if (!user) return { success: false, message: "User not found." };

    // generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    await user.save();

    // send OTP
await sendEmailOtp(email, otp, "forgotPassword");
    // await sendSmsOtp(user.mobile, otp);

    return { success: true, message: "OTP sent to your email." };
  },
};
const ResetPassword = {
  type: MessageType,
  args: {
    email: { type: GraphQLString },
    newPassword: { type: new GraphQLNonNull(GraphQLString) },
  },
  async resolve(_, { email, newPassword }) {
     
    const user = await User.findOne({ where: { email } });
    if (!user) return { success: false, message: "User not found." };

    
    user.password = await hashPassword(newPassword);
    await user.save();

    return { success: true, message: "Password reset successfully." };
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
      isExist: { type: GraphQLBoolean }, 
      user: { type: UserType },
    },
  }),
  args: {
    email: { type: new GraphQLNonNull(GraphQLString) },
    password: { type: new GraphQLNonNull(GraphQLString) },
  },
  async resolve(_, { email, password }) {
  
     const user = await User.findOne({ where: { email } });
    if (!user) return { success: false, message: "User not found.", isVerified: false, isExist: false ,user: null, };

    let isValid = false;


if (user.isVerified) {
  isValid = await comparePassword(password, user.password);
} else {

  isValid = password === user.password;
}

    if (!isValid) return { success: false, message: "Invalid credentials.", isVerified: false,isExist: true ,user: null };

    // if user not verified → resend OTP automatically
    if (!user.isVerified) {
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      user.otp = otp;
      await user.save();

      await sendEmailOtp(email, otp, "verifyEmail");
      // await sendSmsOtp(user.mobile, otp);

      return {
        success: false,
        message: "Account not verified. OTP resent to email.",
        isVerified: false,
        isExist: true ,
        user: null,
      };
    }

    // if verified → allow login
    const token = generateToken(user);
    return { success: true, message: "Login successfully.", token:token, isVerified: true,isExist: true , user, };
  },
};


const VerifyOtp = {
  type: MessageType,
  args: {
    email: { type: new GraphQLNonNull(GraphQLString) },
    otp: { type: new GraphQLNonNull(GraphQLString) },
  },
  async resolve(_, { email, otp }) {
    const user = await User.findOne({ where: { email } });
    if (!user) return { success: false, message: "User not found." };

    if (user.otp !== otp) {
      return { success: false, message: "Invalid OTP." };
    }

    if (!user.isVerified) {

      user.password = await hashPassword(user.password);
      user.isVerified = true;
      user.otp = null;
     
      await user.save();
      return { success: true, message: "User verified successfully." };
    }

    if (user.isVerified) {
      
      user.otp = null;
      await user.save();
      return { success: true, message: "OTP verified for password reset." };
    }

    return { success: false, message: "Invalid OTP flow." };
  },
};

module.exports = { Register, Login, VerifyOtp ,ForgotPassword,ResetPassword };
