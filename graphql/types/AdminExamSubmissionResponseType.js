const {
  GraphQLObjectType,
  GraphQLString,
  GraphQLBoolean,
  GraphQLInt,
  GraphQLFloat,
} = require("graphql");

const AdminExamSubmissionResponseType = new GraphQLObjectType({
  name: "AdminExamSubmissionResponse",
  fields: () => ({
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    adminExamId: { type: GraphQLInt },
    totalScore: { type: GraphQLFloat },
    examTotalMarks: { type: GraphQLFloat },
    correctAnswers: { type: GraphQLInt },
    totalQuestions: { type: GraphQLInt },
    percentage: { type: GraphQLFloat },
    submittedAt: { type: GraphQLString },
  }),
});

module.exports = AdminExamSubmissionResponseType;
