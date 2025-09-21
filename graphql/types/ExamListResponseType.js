const { GraphQLObjectType, GraphQLList, GraphQLInt } = require("graphql");
const ExamType = require("./ExamType");

const ExamListResponseType = new GraphQLObjectType({
  name: "ExamListResponse",
  fields: {
    rows: { type: new GraphQLList(ExamType) },
    count: { type: GraphQLInt },
  },
});

module.exports = ExamListResponseType;
