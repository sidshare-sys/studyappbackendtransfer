const {
  GraphQLInputObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLList,
  GraphQLNonNull,
} = require("graphql");

const AdminAnswerSubmissionInputType = new GraphQLInputObjectType({
  name: "AdminAnswerSubmissionInput",
  fields: () => ({
    questionId: { type: new GraphQLNonNull(GraphQLInt) },
    questionNumber: { type: new GraphQLNonNull(GraphQLInt) },
    selectedAnswer: { type: GraphQLString },
    textAnswer: { type: GraphQLString },
    timeTakenSec: { type: GraphQLInt },
  }),
});

const AdminExamSubmissionInputType = new GraphQLInputObjectType({
  name: "AdminExamSubmissionInput",
  fields: () => ({
    examId: { type: new GraphQLNonNull(GraphQLInt) },
    answers: { type: new GraphQLList(AdminAnswerSubmissionInputType) },
    totalTimeTakenSec: { type: GraphQLInt },
    submissionType: { type: GraphQLString },
  }),
});

module.exports = {
  AdminExamSubmissionInputType,
  AdminAnswerSubmissionInputType,
};