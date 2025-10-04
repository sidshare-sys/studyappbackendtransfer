const {
  GraphQLObjectType,
  GraphQLID,
  GraphQLString,
  GraphQLInt,
  GraphQLBoolean,
} = require("graphql");

const EmailTrackingType = new GraphQLObjectType({
  name: "EmailTracking",
  fields: () => ({
    id: { type: GraphQLID },
    userId: { type: GraphQLInt },
    email: { type: GraphQLString },
    emailType: { type: GraphQLString },
    subject: { type: GraphQLString },
    status: { type: GraphQLString },
    sentAt: { type: GraphQLString },
    errorMessage: { type: GraphQLString },
    metadata: { type: GraphQLString },
    createdAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
  }),
});

module.exports = EmailTrackingType;