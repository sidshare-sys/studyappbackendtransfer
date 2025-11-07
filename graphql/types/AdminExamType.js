const {
  GraphQLObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLFloat,
  GraphQLList,
} = require("graphql");
const AdminAnswerType = require("./AdminAnswerType");

const AdminExamType = new GraphQLObjectType({
  name: "AdminExam",
  fields: () => ({
    id: { type: GraphQLInt },
    examId: { type: GraphQLInt },
    adminId: { type: GraphQLInt },
    status: { type: GraphQLString },
    startedAt: { type: GraphQLString },
    submittedAt: { type: GraphQLString },
    score: { type: GraphQLFloat },
    timeTakenSec: { type: GraphQLInt },
    answers: { type: new GraphQLList(AdminAnswerType) },
  }),
});

module.exports = AdminExamType;