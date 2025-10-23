const {
  GraphQLObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLFloat,
  GraphQLList,
} = require("graphql");
const GraphQLJSON = require('graphql-type-json');
const OptionType = new GraphQLObjectType({
  name: "Option",
  fields: {
    id: { type: GraphQLString },
    text: { type: GraphQLString },
  },
});
const QuestionType = new GraphQLObjectType({
  name: "Question",
  fields: () => ({
    id: { type: GraphQLInt },
    examId: { type: GraphQLInt },
    questionNumber: { type: GraphQLInt },
    questionText: { type: GraphQLString },
    questionType: { type: GraphQLString }, // ENUM string
    options: { type: new GraphQLList(OptionType) }, // JSON stored as string
    correctAnswer: { type: GraphQLString }, // JSON stored as string
    marks: { type: GraphQLFloat },
  }),
});

module.exports = QuestionType;
