const { GraphQLObjectType, GraphQLID, GraphQLString, GraphQLBoolean, GraphQLInt } = require("graphql");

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
  }),
});

module.exports = UserType;
