const {
  GraphQLObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLBoolean,
  GraphQLFloat,
} = require("graphql");
const UserType = require("./AdminType");

const ReferralType = new GraphQLObjectType({
  name: "Referral",
  description: "Referral details",
  fields: () => ({
    id: { type: GraphQLInt },
    code: { type: GraphQLString },
    ref_userid: { type: GraphQLInt },
    discount_type: { type: GraphQLString },
    discount_value: { type: GraphQLFloat },
    isActive: { type: GraphQLBoolean },
    createdAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
    referrer: { type: UserType },
  }),
});

module.exports = ReferralType;
