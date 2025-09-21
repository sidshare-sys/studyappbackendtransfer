const { GraphQLObjectType, GraphQLString, GraphQLInt, GraphQLJSON } = require("graphql");
const QuestionType = require("./QuestionType");
 

const QuestionResponseType = new GraphQLObjectType({
  name: "QuestionResponse",
  fields: {
    success: { type: GraphQLString },
    message: { type: GraphQLString },
    question: { type: QuestionType }, 
  },
});

module.exports = QuestionResponseType;
