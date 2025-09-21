const {
  GraphQLObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLFloat,
  GraphQLList,
} = require("graphql");
const GraphQLJSON = require('graphql-type-json');
const QuestionType = new GraphQLObjectType({
  name: "Question",
  fields: () => ({
    id: { type: GraphQLInt },
    examId: { type: GraphQLInt },
    questionText: { type: GraphQLString },
    questionType: { type: GraphQLString }, // ENUM string
    options: { type: GraphQLString }, // JSON stored as string
    correctAnswer: { type: GraphQLString }, // JSON stored as string
    marks: { type: GraphQLFloat },
  }),
});

module.exports = QuestionType;
