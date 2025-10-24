const {
  GraphQLObjectType,
  GraphQLString,
  GraphQLBoolean,
  GraphQLInt,
  GraphQLFloat,
} = require("graphql");

const ExamSubmissionResponseType = new GraphQLObjectType({
  name: "ExamSubmissionResponse",
  fields: () => ({
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    studentExamId: { type: GraphQLInt },
    totalScore: { type: GraphQLFloat },
    correctAnswers: { type: GraphQLInt },
    totalQuestions: { type: GraphQLInt },
    percentage: { type: GraphQLFloat },
    submittedAt: { type: GraphQLString },
  }),
});

module.exports = ExamSubmissionResponseType;