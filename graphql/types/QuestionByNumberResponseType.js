const {
  GraphQLObjectType,
  GraphQLString,
  GraphQLBoolean,
} = require("graphql");
const QuestionType = require("./QuestionType");

const QuestionByNumberResponseType = new GraphQLObjectType({
  name: "QuestionByNumberResponse",
  fields: () => ({
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    question: { type: QuestionType },
  }),
});

module.exports = QuestionByNumberResponseType;