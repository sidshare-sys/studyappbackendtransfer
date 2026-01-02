const {
  GraphQLString,
  GraphQLNonNull,
  GraphQLInt,
  GraphQLObjectType,
  GraphQLBoolean,
} = require("graphql");
const UserType = require("../types/UserType");
const MessageType = require("../types/MessageType");
const RegisterResponseType = require("../types/RegisterResponseType");
const { User, Zone, Country, School, CountryClassLevel } = require("../models");
const CountryClassLevelType = require("../types/CountryClassLevelType");
const moment = require("moment");

const {
  hashPassword,
  comparePassword,
  generateToken,
} = require("../../utils/auth");
const { sendEmailOtp, sendLoginCredentials } = require("../../utils/otp");
const { 
  isValidFCMTokenFormat, 
  checkFCMTokenExists, 
  addFCMTokenToUser 
} = require("../../utils/fcmHelper");

const Register = {
  type: RegisterResponseType,
  args: {
    fullname: { type: GraphQLString, description: "Full name of the user" },
    email: {
      type: GraphQLString,
      description: "Valid email address (example: user@example.com)",
    },
    mobile: {
      type: GraphQLString,
      description: "Mobile number (example: 9876543210)",
    },
    password: {
      type: GraphQLString,
      description: "Password (will be hashed after verification)",
    },
    dob: {
      type: GraphQLString,
      description: "Date of Birth in format DD-MM-YYYY",
    },
    gender: {
      type: GraphQLString,
      description: "Gender: male | female | other",
    },
    class: { type: GraphQLString, description: "Class of student (1 to 10)" },
    country: {
      type: GraphQLString,
      description: "Country name (default: India)",
    },
    zoneId: { type: GraphQLInt, description: "Zone id within the selected country" },
    schoolId: { type: GraphQLInt, description: "School id within the selected zone" },
    isOnlineExam: { type: new GraphQLNonNull(GraphQLBoolean) } 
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
      country,
      zoneId,
      schoolId,
      isOnlineExam,
    }
  ) {
    try {
      if (
        !fullname ||
        !email ||
        !password ||
        // !dob ||
        // !gender ||
        !userClass 
      ) {
        return {
          success: false,
          message: "All fields are required.",
          user: null,
        };
      }

      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return {
          success: false,
          message: "This email is already used. Try another one 📧.",
          user: null,
        };
      }

      const formattedDob = dob ? moment(dob, "DD-MM-YYYY").format("YYYY-MM-DD") : null;
      const otp = Math.floor(100000 + Math.random() * 900000).toString();

      let finalZoneId = null;
      let finalSchoolId = null;
      if (zoneId != null) {
        const zone = await Zone.findByPk(zoneId);
        if (!zone) {
          return { success: false, message: "Invalid zone", user: null };
        }
        if (country) {
          const c = await Country.findOne({ where: { name: country } });
          if (c && zone.countryId !== c.id) {
            return { success: false, message: "Zone does not belong to selected country", user: null };
          }
        }
        finalZoneId = zone.id;
      }

      if (schoolId != null) {
        const school = await School.findByPk(schoolId);
        if (!school) {
          return { success: false, message: "Invalid school", user: null };
        }
        if (finalZoneId != null && school.zoneId !== finalZoneId) {
          return { success: false, message: "School does not belong to selected zone", user: null };
        }
        finalSchoolId = school.id;
      }

      const newUser = await User.create({
        fullname,
        email,
        mobile: mobile || null,
        password, // hash after OTP verified
        dob: formattedDob,
        gender: gender || null,
        class: userClass,
        country,
        otp,
        zoneId: finalZoneId,
        schoolId: finalSchoolId,
        isOnlineExam,
        isVerified: false,
        isPaid: false,
      });

      await sendEmailOtp(email, otp, "register");

      return {
        success: true,
        message: "OTP sent to your email.",
        user: newUser,
      };
    } catch (error) {
      console.error("Register error:", error);
      return {
        success: false,
        message: "Registration failed. " + error.message,
        user: null,
      };
    }
  },
};

const ResendVerificationOtp = {
  type: MessageType,
  args: {
    email: { type: new GraphQLNonNull(GraphQLString) },
  },
  async resolve(_, { email }) {
    try {
      const user = await User.findOne({ where: { email } });
      if (!user) {
        return { success: false, message: "User not found." };
      }

      if (user.isVerified) {
        return { success: false, message: "User already verified." };
      }

      
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      user.otp = otp;
      await user.save();

      await sendEmailOtp(email, otp, "verifyEmail");

      return {
        success: true,
        message: "OTP resent successfully to your email.",
      };
    } catch (error) {
      console.error("ResendVerificationOtp error:", error);
      return {
        success: false,
        message: "Failed to resend OTP. " + error.message,
      };
    }
  },
};


const ForgotPassword = {
  type: MessageType,
  args: {
    email: { type: new GraphQLNonNull(GraphQLString) },
  },
  async resolve(_, { email }) {
    try {
      const user = await User.findOne({ where: { email } });
      if (!user) return { success: false, message: "User not found." };

      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      user.otp = otp;
      await user.save();

      await sendEmailOtp(email, otp, "forgotPassword");

      return { success: true, message: "OTP sent to your email." };
    } catch (error) {
      console.error("ForgotPassword error:", error);
      return {
        success: false,
        message: "Something went wrong. " + error.message,
      };
    }
  },
};

const ResetPassword = {
  type: MessageType,
  args: {
    email: { type: GraphQLString },
    newPassword: { type: new GraphQLNonNull(GraphQLString) },
  },
  async resolve(_, { email, newPassword }) {
    try {
      const user = await User.findOne({ where: { email } });
      if (!user) return { success: false, message: "User not found." };

      user.password = await hashPassword(newPassword);
      await user.save();

      return { success: true, message: "Password reset successfully." };
    } catch (error) {
      console.error("ResetPassword error:", error);
      return { success: false, message: "Reset failed. " + error.message };
    }
  },
};

// const Login = {
//   type: new GraphQLObjectType({
//     name: "LoginResponse",
//     fields: {
//       success: { type: GraphQLBoolean },
//       message: { type: GraphQLString },
//       token: { type: GraphQLString },
//       isVerified: { type: GraphQLBoolean },
//       isExist: { type: GraphQLBoolean },
//       user: { type: UserType },
//     },
//   }),
//   args: {
//     email: { type: new GraphQLNonNull(GraphQLString) },
//     password: { type: new GraphQLNonNull(GraphQLString) },
//   },
//   async resolve(_, { email, password }) {
//     try {
//       const user = await User.findOne({ where: { email } });
//       if (!user)
//         return { success: false, message: "User not found.", isVerified: false, isExist: false, user: null };

//       let isValid = false;
//       if (user.isVerified) {
//         isValid = await comparePassword(password, user.password);
//       } else {
//         isValid = password === user.password;
//       }

//       if (!isValid)
//         return { success: false, message: "Invalid credentials.", isVerified: false, isExist: true, user: null };

//       if (!user.isVerified) {
//         const otp = Math.floor(100000 + Math.random() * 900000).toString();
//         user.otp = otp;
//         await user.save();

//         await sendEmailOtp(email, otp, "verifyEmail");

//         return {
//           success: false,
//           message: "Account not verified. OTP resent to email.",
//           isVerified: false,
//           isExist: true,
//           user: null,
//         };
//       }

//       const token = generateToken(user);
//       return { success: true, message: "Login successfully.", token, isVerified: true, isExist: true, user };
//     } catch (error) {
//       console.error("Login error:", error);
//       return { success: false, message: "Login failed. " + error.message, isVerified: false, isExist: false, user: null };
//     }
//   },
// };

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
      classLevel: { type: CountryClassLevelType },
    },
  }),
  args: {
    email: { type: new GraphQLNonNull(GraphQLString) },
    password: { type: new GraphQLNonNull(GraphQLString) },
    fcmToken: { type: GraphQLString },
    platform: { type: GraphQLString },
    deviceInfo: { type: GraphQLString },
  },
  async resolve(_, { email, password, fcmToken, platform, deviceInfo }) {
    try {
      const user = await User.findOne({ where: { email } });
      if (!user)
        return {
          success: false,
          message: "User not found.",
          isVerified: false,
          isExist: false,
          user: null,
        };

      let isValid = false;
      if (user.isVerified) {
        isValid = await comparePassword(password, user.password);
      } else {
        isValid = password === user.password;
      }

      if (!isValid)
        return {
          success: false,
          message: "Invalid credentials.",
          isVerified: false,
          isExist: true,
          user: null,
        };

      if (!user.isVerified) {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        user.otp = otp;
        await user.save();

        await sendEmailOtp(email, otp, "verifyEmail");

        return {
          success: false,
          message: "Account not verified. OTP resent to email.",
          isVerified: false,
          isExist: true,
          user: null,
        };
      }

      // Update last login timestamp
      user.lastLoginAt = new Date();
      await user.save();

      // Handle FCM token for mobile platforms only
      if (fcmToken && platform && (platform === 'android' || platform === 'ios')) {
        console.log(`📱 Processing FCM token for ${platform} platform`);
        
        // Validate FCM token format
        if (isValidFCMTokenFormat(fcmToken)) {
          try {
            // Check if token already exists for this user
            const tokenExists = await checkFCMTokenExists(user.id, fcmToken);
            
            if (!tokenExists) {
              // Add new FCM token
              await addFCMTokenToUser(user.id, fcmToken, platform, deviceInfo);
              console.log(`✅ FCM token registered for user ${user.id}`);
            } else {
              console.log(`⚠️ FCM token already exists for user ${user.id}`);
            }
          } catch (fcmError) {
            console.error('❌ FCM token processing error:', fcmError);
            // Don't fail login if FCM token processing fails
          }
        } else {
          console.log(`❌ Invalid FCM token format for user ${user.id}`);
        }
      } else if (fcmToken && (!platform || (platform !== 'android' && platform !== 'ios'))) {
        console.log(`🚫 FCM token ignored for platform: ${platform || 'unknown'}`);
      }

    
      const token = generateToken(user);

      const rawClass = typeof user.class === 'number' ? user.class : (() => {
        const m = String(user.class || "").match(/\d+/);
        return m ? Number(m[0]) : null;
      })();

      let classLevel = null;
      if (Number.isInteger(rawClass) && rawClass >= 1 && rawClass <= 12) {
        const c = await Country.findOne({ where: { name: user.country } });
        const cid = c ? c.id : null;
        if (cid) {
          const row = await CountryClassLevel.findOne({ where: { countryId: cid, value: rawClass } });
          classLevel = row || { countryId: cid, value: rawClass, title: `Class ${rawClass}`, isActive: true };
        } else {
          classLevel = { value: rawClass, title: `Class ${rawClass}`, isActive: true };
        }
      }

      return {
        success: true,
        message: "Login successful.",
        token,
        isVerified: true,
        isExist: true,
        user,
        classLevel,
      };
    } catch (error) {
      console.error("Login error:", error);
      return {
        success: false,
        message: "Login failed. " + error.message,
        isVerified: false,
        isExist: false,
        user: null,
      };
    }
  },
};

const VerifyOtp = {
  type: MessageType,
  args: {
    email: { type: new GraphQLNonNull(GraphQLString) },
    otp: { type: new GraphQLNonNull(GraphQLString) },
  },
  async resolve(_, { email, otp }) {
    try {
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
    } catch (error) {
      console.error("VerifyOtp error:", error);
      return {
        success: false,
        message: "Verification failed. " + error.message,
      };
    }
  },
};

const AddUser = {
  type: RegisterResponseType, // returns { success, message, user }
  args: {
    fullname: { type: new GraphQLNonNull(GraphQLString) },
    email: { type: new GraphQLNonNull(GraphQLString) },
    mobile: { type: new GraphQLNonNull(GraphQLString) },
    password: { type: new GraphQLNonNull(GraphQLString) },
    dob: { type: GraphQLString },
    gender: { type: new GraphQLNonNull(GraphQLString) },
    class: { type: new GraphQLNonNull(GraphQLString) },
    isOnlineExam: { type: GraphQLBoolean },
    country: { type: GraphQLString },
    zoneId: { type: GraphQLInt },
    schoolId: { type: GraphQLInt },
  },
  async resolve(
    _,
    { fullname, email, mobile, password, dob, gender, class: userClass, isOnlineExam, country, zoneId, schoolId }
  ) {
    try {
      const existing = await User.findOne({ where: { email } });
      if (existing) {
        return {
          success: false,
          message: "Email already exists.",
          user: null,
        };
      }

      const formattedDob = dob ? moment(dob, "DD-MM-YYYY").format("YYYY-MM-DD") : null;
      const plainPassword = password; // Store original password for email
      const hashedPassword = await hashPassword(password);

      let finalZoneId = null;
      let finalSchoolId = null;
      if (zoneId != null) {
        const zone = await Zone.findByPk(zoneId);
        if (!zone) {
          return { success: false, message: "Invalid zone", user: null };
        }
        if (country) {
          const c = await Country.findOne({ where: { name: country } });
          if (c && zone.countryId !== c.id) {
            return { success: false, message: "Zone does not belong to selected country", user: null };
          }
        }
        finalZoneId = zone.id;
      }

      if (schoolId != null) {
        const school = await School.findByPk(schoolId);
        if (!school) {
          return { success: false, message: "Invalid school", user: null };
        }
        if (finalZoneId != null && school.zoneId !== finalZoneId) {
          return { success: false, message: "School does not belong to selected zone", user: null };
        }
        finalSchoolId = school.id;
      }

      const user = await User.create({
        fullname,
        email,
        mobile,
        password: hashedPassword,
        dob: formattedDob,
        gender,
        class: userClass,
        isOnlineExam: isOnlineExam || false,
        country: country || "India",
        zoneId: finalZoneId,
        schoolId: finalSchoolId,
        isVerified: true,
      });

      // Send login credentials email
      // In AddUser mutation, around line 444:
      try {
        await sendLoginCredentials(email, fullname, plainPassword);
        console.log("✅ Email sent successfully to:", email);
      } catch (emailError) {
        console.error("❌ Email sending failed:", emailError.message);
        // Don't throw error to prevent user creation failure
      }

      return {
        success: true,
        message: "User added successfully and login credentials sent to email",
        user,
      };
    } catch (error) {
      console.error("AddUser error:", error);
      return {
        success: false,
        message: "AddUser failed. " + error.message,
        user: null,
      };
    }
  },
};

const UpdateUser = {
  type: RegisterResponseType,
  args: {
    id: { type: new GraphQLNonNull(GraphQLInt) },
    fullname: { type: GraphQLString },
    email: { type: GraphQLString },
    mobile: { type: GraphQLString },
    password: { type: GraphQLString },
    dob: { type: GraphQLString },
    gender: { type: GraphQLString },
    class: { type: GraphQLString },
    isOnlineExam: { type: GraphQLBoolean },
    country: { type: GraphQLString },
    isVerified: { type: GraphQLBoolean },
    isPaid: { type: GraphQLBoolean },
    zoneId: { type: GraphQLInt },
    schoolId: { type: GraphQLInt },
  },
  async resolve(_, args) {
    try {
      const user = await User.findByPk(args.id);
      if (!user) {
        return {
          success: false,
          message: "User not found.",
          user: null,
        };
      }

      let plainPassword = null;
      if (args.password) {
        plainPassword = args.password; // Store original password for email
        args.password = await hashPassword(args.password);
      }

      if (args.dob) {
        args.dob = moment(args.dob, "DD-MM-YYYY").format("YYYY-MM-DD");
      }

      if (args.zoneId != null) {
        const zone = await Zone.findByPk(args.zoneId);
        if (!zone) {
          return { success: false, message: "Invalid zone", user: null };
        }
        if (args.country || user.country) {
          const name = args.country || user.country;
          const c = await Country.findOne({ where: { name } });
          if (c && zone.countryId !== c.id) {
            return { success: false, message: "Zone does not belong to selected country", user: null };
          }
        }
      }

      if (args.schoolId != null) {
        const school = await School.findByPk(args.schoolId);
        if (!school) {
          return { success: false, message: "Invalid school", user: null };
        }
        const targetZoneId = args.zoneId != null ? args.zoneId : user.zoneId;
        if (targetZoneId != null && school.zoneId !== targetZoneId) {
          return { success: false, message: "School does not belong to selected zone", user: null };
        }
      }

      const wasPaid = !!user.isPaid;

      await user.update(args);

      if (args.isPaid === true && !wasPaid) {
        const { FeeReceipt, Country, CountryAdminData, sequelize } = require('../models');
        const { generateFeeReceiptPDF } = require('../../utils/receiptGenerator');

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

          const amount = typeof c?.price === 'number' ? c.price : 0;
          const cur = c?.currency;
          const currency = typeof cur === 'string' ? cur : (cur && (cur.code || cur.name)) || 'INR';

          const { filePath } = await generateFeeReceiptPDF({
            user,
            details: {
              receiptNumber,
              amount,
              currency,
              paymentMode: 'offline',
              transactionDetails: '',
              examPackageName: 'Twilight Finland Global Science Quest',
              date: new Date()
            },
            adminData
          });

          if (receipt) {
            await receipt.update({ amount, currency, paymentMode: 'offline', transactionDetails: '', receiptPdfPath: filePath }, { transaction: t });
          } else {
            receipt = await FeeReceipt.create({ userId: user.id, receiptNumber, amount, currency, paymentMode: 'offline', transactionDetails: '', receiptPdfPath: filePath }, { transaction: t });
          }
          if (!user.receiptNumber) await user.update({ receiptNumber }, { transaction: t });
          await t.commit();
        } catch (genErr) {
          await t.rollback();
          console.error('Failed to generate offline receipt:', genErr.message);
        }
      }

      // Send updated credentials email only if password was changed
      if (plainPassword) {
        try {
          await sendLoginCredentials(
            args.email || user.email, 
            args.fullname || user.fullname, 
            plainPassword
          );
        } catch (emailError) {
          console.error("Failed to send updated credentials email:", emailError);
          // Don't fail the user update if email fails
        }
      }

      return {
        success: true,
        message: plainPassword 
          ? "User updated successfully and new credentials sent to email" 
          : "User updated successfully",
        user,
      };
    } catch (error) {
      console.error("UpdateUser error:", error);
      return {
        success: false,
        message: "UpdateUser failed. " + error.message,
        user: null,
      };
    }
  },
};


module.exports = { Register, Login, VerifyOtp, ForgotPassword, ResetPassword ,AddUser ,UpdateUser,ResendVerificationOtp };
