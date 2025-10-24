// const { GraphQLObjectType, GraphQLBoolean, GraphQLInt, GraphQLString } = require("graphql");
// const RealExamDataType = require("./RealExamDataType");

// const RealExamDataResponseType = new GraphQLObjectType({
//   name: "RealExamDataResponse",
//   fields: () => ({
//     success: { type: GraphQLBoolean },
//     examId: { type: GraphQLInt },
//     message: { type: GraphQLString },
//     data: { type: RealExamDataType },
//   }),
// });

// module.exports = RealExamDataResponseType;
const { GraphQLObjectType, GraphQLBoolean, GraphQLInt, GraphQLString, GraphQLList } = require("graphql");
const RealExamDataType = require("./RealExamDataType");

const RealExamDataResponseType = new GraphQLObjectType({
  name: "RealExamDataResponse",
  fields: () => ({
    success: { type: GraphQLBoolean },
    examId: { type: GraphQLInt },
    message: { type: GraphQLString },
    data: { type: RealExamDataType }, // Single exam data (most recent or specific)
    allExams: { type: new GraphQLList(RealExamDataType) }, // Array of all exams
  }),
});

module.exports = RealExamDataResponseType;