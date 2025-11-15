const {
  GraphQLObjectType,
  GraphQLString,
  GraphQLBoolean,
} = require("graphql");
const QuestionType = require("./QuestionType");
const CaseStudyParagraphType = require("./CaseStudyParagraphType");

const QuestionByNumberResponseType = new GraphQLObjectType({
  name: "QuestionByNumberResponse",
  fields: () => ({
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    question: { type: QuestionType },
    paragraph: { type: CaseStudyParagraphType },
  }),
});

module.exports = QuestionByNumberResponseType;