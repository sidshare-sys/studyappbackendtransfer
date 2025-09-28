const {
  GraphQLObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLFloat,
  GraphQLBoolean,
} = require("graphql");

const StudentAnswerType = new GraphQLObjectType({
  name: "StudentAnswer",
  fields: () => ({
    id: { type: GraphQLInt },
    studentExamId: { type: GraphQLInt },
    questionId: { type: GraphQLInt },
    answer: { type: GraphQLString }, // JSON as string
    isCorrect: { type: GraphQLBoolean },
    marksAwarded: { type: GraphQLFloat },
  }),
});

module.exports = StudentAnswerType;
