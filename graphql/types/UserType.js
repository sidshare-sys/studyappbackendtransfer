const { GraphQLObjectType, GraphQLID, GraphQLString, GraphQLBoolean, GraphQLInt, GraphQLFloat } = require("graphql");

const UserType = new GraphQLObjectType({
  name: "User",
  fields: () => ({
    id: { type: GraphQLID },
    fullname: { type: GraphQLString },
    email: { type: GraphQLString },
    mobile: { type: GraphQLString },
    dob: { type: GraphQLString }, 
    gender: { type: GraphQLString },
    class: { type: GraphQLString },
    isOnlineExam:{type:GraphQLBoolean},
    country: { type: GraphQLString },
    isVerified: { type: GraphQLBoolean },
    isPaid: {type: GraphQLBoolean },
    receiptNumber: { type: GraphQLString },
    zoneId: { type: GraphQLInt },
    schoolId: { type: GraphQLInt },
    lastLoginAt: { type: GraphQLString },
    createdAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
    zone: {
      type: new GraphQLObjectType({
        name: 'UserZone',
        fields: {
          id: { type: GraphQLID },
          name: { type: GraphQLString }
        }
      }),
      resolve(parent) {
        return parent.zone;
      }
    },
    school: {
      type: new GraphQLObjectType({
        name: 'UserSchool',
        fields: {
          id: { type: GraphQLID },
          name: { type: GraphQLString }
        }
      }),
      resolve(parent) {
        return parent.school;
      }
    },
    feeReceipt: {
      type: new GraphQLObjectType({
        name: 'UserFeeReceipt',
        fields: {
          id: { type: GraphQLID },
          receiptNumber: { type: GraphQLString },
          amount: { type: GraphQLFloat },
          currency: { type: GraphQLString },
          paymentMode: { type: GraphQLString },
          generatedAt: { type: GraphQLString },
          createdAt: { type: GraphQLString }
        }
      }),
      resolve(parent) {
        return parent.feeReceipt;
      }
    }
  }),
});

module.exports = UserType;
