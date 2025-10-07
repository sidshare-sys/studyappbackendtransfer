const { 
  GraphQLList,
  GraphQLInt,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLBoolean,
  GraphQLString,
} = require("graphql");
const UserType = require("../types/UserType");
const { Referral, User } = require("../models");

const ReferralStudentsResponseType = new GraphQLObjectType({
  name: "ReferralStudentsByUserResponse",
  fields: {
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    data: { type: new GraphQLList(UserType) },
  },
});

const GetStudentsByReferrerUserId = {
  type: ReferralStudentsResponseType,
  args: { refUserId: { type: new GraphQLNonNull(GraphQLInt) } },
  resolve: async (_, { refUserId }) => {
    try {
      const referralCodes = await Referral.findAll({
        where: { ref_userid: refUserId },
        attributes: ["code"],
      });

      if (!referralCodes || referralCodes.length === 0) {
        return {
          success: false,
          message: "This user has not created any referral codes.",
          data: [],
        };
      }

      const codes = referralCodes.map(r => r.code);

      const referredStudents = await User.findAll({
        where: { referralCode: codes }, 
      });

      if (!referredStudents || referredStudents.length === 0) {
        return {
          success: false,
          message: "No students found for this user's referral codes.",
          data: [],
        };
      }

      return {
        success: true,
        message: "Referred students fetched successfully.",
        data: referredStudents,
      };
    } catch (error) {
      return {
        success: false,
        message: "Failed to fetch referred students: " + error.message,
        data: [],
      };
    }
  },
};

module.exports = {
  GetStudentsByReferrerUserId,
};
