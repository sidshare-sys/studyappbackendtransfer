const {
  GraphQLString,
  GraphQLNonNull,
  GraphQLInt,
  GraphQLFloat,
  GraphQLBoolean,
  GraphQLObjectType, 
  GraphQLList,       
} = require("graphql");
const MessageType = require("../types/MessageType");
const ReferralType = require("../types/ReferralType");
const { Referral, User } = require("../models");

const ReferralResponseType = new GraphQLObjectType({
  name: "ReferralResponse",
  fields: {
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    data: { type: ReferralType }, 
  },
});

const CreateReferral = {
  type: ReferralResponseType,
  args: {
    code: { type: new GraphQLNonNull(GraphQLString) },
    ref_userid: { type: GraphQLInt },
    discount_type: { type: GraphQLString },
    discount_value: { type: GraphQLFloat },
    isActive: { type: GraphQLBoolean },
  },
  async resolve(_, args) {
    try {
      const existing = await Referral.findOne({ where: { code: args.code } });
      if (existing) {
        return { success: false, message: "Referral code already exists.", data: null };
      }

      const referral = await Referral.create({
        ...args,
        ref_userid: args.ref_userid || 0, // store 0 if not given
      });

      return { success: true, message: "Referral created successfully.", data: referral };
    } catch (error) {
      return { success: false, message: "CreateReferral failed: " + error.message, data: null };
    }
  },
};

const UpdateReferral = {
  type: ReferralResponseType,
  args: {
    id: { type: new GraphQLNonNull(GraphQLInt) },
    code: { type: GraphQLString },
    discount_type: { type: GraphQLString },
    discount_value: { type: GraphQLFloat },
    isActive: { type: GraphQLBoolean },
  },
  async resolve(_, { id, ...updateData }) {
    try {
      const referral = await Referral.findByPk(id);
      if (!referral) {
        return { success: false, message: "Referral not found.", data: null };
      }

      await referral.update(updateData);
      return { success: true, message: "Referral updated successfully.", data: referral };
    } catch (error) {
      return { success: false, message: "UpdateReferral failed: " + error.message, data: null };
    }
  },
};

const DeleteReferral = {
  type: MessageType,
  args: { id: { type: new GraphQLNonNull(GraphQLInt) } },
  async resolve(_, { id }) {
    try {
      const deleted = await Referral.destroy({ where: { id } });
      if (!deleted) {
        return { success: false, message: "Referral not found or already deleted." };
      }
      return { success: true, message: "Referral deleted successfully." };
    } catch (error) {
      return { success: false, message: "DeleteReferral failed: " + error.message };
    }
  },
};

module.exports = {
  CreateReferral,
  UpdateReferral,
  DeleteReferral,
};
