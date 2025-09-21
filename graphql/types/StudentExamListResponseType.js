const { GraphQLObjectType, GraphQLList, GraphQLInt } = require("graphql");
const StudentExamType = require("./StudentExamType");

const StudentExamListResponseType = new GraphQLObjectType({
  name: "StudentExamListResponse",
  fields: {
    rows: { type: new GraphQLList(StudentExamType) },
    count: { type: GraphQLInt },
  },
});

module.exports = StudentExamListResponseType;
