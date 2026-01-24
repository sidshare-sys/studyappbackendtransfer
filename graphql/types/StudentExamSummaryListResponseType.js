const { GraphQLObjectType, GraphQLList, GraphQLInt } = require("graphql");
const StudentExamSummaryType = require("./StudentExamSummaryType");

const StudentExamSummaryListResponseType = new GraphQLObjectType({
  name: "StudentExamSummaryListResponse",
  fields: {
    rows: { type: new GraphQLList(StudentExamSummaryType) },
    totalCount: { type: GraphQLInt },
    totalPages: { type: GraphQLInt },
    currentPage: { type: GraphQLInt },
    pageSize: { type: GraphQLInt },
  },
});

module.exports = StudentExamSummaryListResponseType;
