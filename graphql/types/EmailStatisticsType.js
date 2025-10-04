const {
  GraphQLObjectType,
  GraphQLInt,
} = require("graphql");

const EmailStatisticsType = new GraphQLObjectType({
  name: "EmailStatistics",
  fields: () => ({
    totalUsers: { type: GraphQLInt },
    withWelcomeEmail: { type: GraphQLInt },
    withoutWelcomeEmail: { type: GraphQLInt },
    emailsSent: { type: GraphQLInt },
    failedEmails: { type: GraphQLInt },
  }),
});

module.exports = EmailStatisticsType;