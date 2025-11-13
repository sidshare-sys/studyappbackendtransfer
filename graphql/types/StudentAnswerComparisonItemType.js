const {
  GraphQLObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLFloat,
  GraphQLBoolean,
} = require("graphql");
const { GraphQLJSON } = require('graphql-type-json');

// Minimal item type returning student's selected answer and the correct answer
const StudentAnswerComparisonItemType = new GraphQLObjectType({
  name: "StudentAnswerComparisonItem",
  fields: () => ({
    questionId: { type: GraphQLInt },
    questionNumber: { type: GraphQLInt },
    questionText: { type: GraphQLString },
    questionType: { type: GraphQLString },
    marks: { type: GraphQLFloat },
    options: { type: GraphQLJSON },
    studentAnswer: { type: GraphQLJSON },
    correctAnswer: { type: GraphQLJSON },
    isCorrect: { type: GraphQLBoolean },
    marksAwarded: { type: GraphQLFloat },
  }),
});

module.exports = StudentAnswerComparisonItemType;