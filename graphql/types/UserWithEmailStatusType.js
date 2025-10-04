const {
  GraphQLObjectType,
  GraphQLID,
  GraphQLString,
  GraphQLBoolean,
} = require("graphql");

const UserWithEmailStatusType = new GraphQLObjectType({
  name: "UserWithEmailStatus",
  fields: () => ({
    id: { type: GraphQLID },
    fullname: { type: GraphQLString },
    email: { type: GraphQLString },
    mobile: { type: GraphQLString },
    dob: { type: GraphQLString },
    gender: { type: GraphQLString },
    class: { type: GraphQLString },
    isOnlineExam: { type: GraphQLBoolean },
    country: { type: GraphQLString },
    isVerified: { type: GraphQLBoolean },
    isPaid: { type: GraphQLBoolean },
    createdAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
    hasReceivedWelcomeEmail: { type: GraphQLBoolean },
    lastEmailSentAt: { type: GraphQLString },
  }),
});

module.exports = UserWithEmailStatusType;