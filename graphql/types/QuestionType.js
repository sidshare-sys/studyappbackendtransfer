const {
  GraphQLObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLFloat,
  GraphQLList,
  GraphQLBoolean,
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
    isImage: { 
      type: GraphQLBoolean, 
      description: "Indicates whether this question contains images in its options. Returns true if any option contains HTML img tags, base64 image data, or blob references.",
      resolve: (parent) => parent.isImage || false 
    },
  }),
});

module.exports = QuestionType;
