const {
  GraphQLInputObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLList,
  GraphQLNonNull,
} = require("graphql");

// Input type for individual answer submission
const AnswerSubmissionInputType = new GraphQLInputObjectType({
  name: "AnswerSubmissionInput",
  fields: () => ({
    questionId: { type: new GraphQLNonNull(GraphQLInt) },
    questionNumber: { type: new GraphQLNonNull(GraphQLInt) },
    selectedAnswer: { type: GraphQLString }, // For MCQ: "A", "B", "C", "D"
    textAnswer: { type: GraphQLString }, // For text-based questions
    timeTakenSec: { type: GraphQLInt }, // Time taken for this question
  }),
});

// Input type for complete exam submission
const ExamSubmissionInputType = new GraphQLInputObjectType({
  name: "ExamSubmissionInput",
  fields: () => ({
    examId: { type: new GraphQLNonNull(GraphQLInt) },
    studentId: { type: new GraphQLNonNull(GraphQLInt) },
    answers: { type: new GraphQLList(AnswerSubmissionInputType) },
    totalTimeTakenSec: { type: GraphQLInt },
    submissionType: { type: GraphQLString }, // "COMPLETE", "PARTIAL", "AUTO_SUBMIT"
  }),
});

module.exports = {
  ExamSubmissionInputType,
  AnswerSubmissionInputType,
};