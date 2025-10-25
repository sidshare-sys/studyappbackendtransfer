const { GraphQLObjectType, GraphQLList, GraphQLInt } = require("graphql");
const QuestionType = require("./QuestionType");

const QuestionListResponseType = new GraphQLObjectType({
  name: "QuestionListResponse",
  fields: {
    rows: { type: new GraphQLList(QuestionType) },
    count: { type: GraphQLInt },
  },
});

module.exports = QuestionListResponseType;