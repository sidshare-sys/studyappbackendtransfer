const {
  GraphQLList,
  GraphQLInt,
  GraphQLString,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLBoolean,
} = require("graphql");
const ReferralType = require("../types/ReferralType");
const { Referral, User, Admin } = require("../models");


const ReferralResponseType = new GraphQLObjectType({
  name: "ReferralResponseQuery",
  fields: {
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    data: { type: new  GraphQLList(ReferralType) }, 
  },
});

const GetAllReferrals = {
  type: ReferralResponseType,
  resolve: async () => {
    try {
      const referrals = await Referral.findAll({
        include: [{ model: Admin, as: "referrer" }],
        order: [["createdAt", "DESC"]],
      });

      return {
        success: true,
        message: "Referrals fetched successfully.",
        data: referrals,
      };
    } catch (error) {
      return {
        success: false,
        message: "Failed to fetch referrals: " + error.message,
        data: [],
      };
    }
  },
};

const GetReferralById = {
  type: ReferralResponseType,
  args: { id: { type: new GraphQLNonNull(GraphQLInt) } },
  resolve: async (_, { id }) => {
    try {
      const referral = await Referral.findByPk(id, {
        include: [{ model: Admin, as: "referrer" }],
      });

      if (!referral) {
        return { success: false, message: "Referral not found.", data: [] };
      }

      return { success: true, message: "Referral fetched successfully.", data: [referral] };
    } catch (error) {
      return { success: false, message: "Failed to fetch referral: " + error.message, data: [] };
    }
  },
};

const GetReferralByCode = {
  type: ReferralResponseType,
  args: { code: { type: new GraphQLNonNull(GraphQLString) } },
  resolve: async (_, { code }) => {
    try {
      const referral = await Referral.findOne({
        where: { code },
        include: [{ model: Admin, as: "referrer" }],
      });

      if (!referral) {
        return { success: false, message: "Referral not found.", data: [] };
      }

      return { success: true, message: "Referral fetched successfully.", data: [referral] };
    } catch (error) {
      return { success: false, message: "Failed to fetch referral: " + error.message, data: [] };
    }
  },
};


const GetReferralsByUserId = {
  type: ReferralResponseType,
  args: { userId: { type: new GraphQLNonNull(GraphQLInt) } },
  resolve: async (_, { userId }) => {
    try {
      const referrals = await Referral.findAll({
        where: { ref_userid: userId },
        include: [{ model: Admin, as: "referrer" }],
        order: [["createdAt", "DESC"]],
      });

      if (!referrals || referrals.length === 0) {
        return { success: false, message: "No referrals found for this user.", data: [] };
      }

      return { success: true, message: "Referrals fetched successfully.", data: referrals };
    } catch (error) {
      return { success: false, message: "Failed to fetch referrals: " + error.message, data: [] };
    }
  },
};

module.exports = {
  GetAllReferrals,
  GetReferralById,
  GetReferralByCode,
  GetReferralsByUserId
};
