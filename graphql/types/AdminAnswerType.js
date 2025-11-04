const { GraphQLObjectType, GraphQLInt, GraphQLString, GraphQLFloat, GraphQLBoolean } = require("graphql");

const AdminAnswerType = new GraphQLObjectType({
  name: "AdminAnswer",
  fields: () => ({
    id: { type: GraphQLInt },
    adminExamId: { type: GraphQLInt },
    questionId: { type: GraphQLInt },
    answer: { type: GraphQLString },
    isCorrect: { type: GraphQLBoolean },
    marksAwarded: { type: GraphQLFloat },
  }),
});

module.exports = AdminAnswerType;