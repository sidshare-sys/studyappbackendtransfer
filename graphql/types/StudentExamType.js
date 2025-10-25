const {
  GraphQLObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLFloat,
  GraphQLList,
} = require("graphql");
const StudentAnswerType = require("./StudentAnswerType");

const StudentExamType = new GraphQLObjectType({
  name: "StudentExam",
  fields: () => ({
    id: { type: GraphQLInt },
    examId: { type: GraphQLInt },
    studentId: { type: GraphQLInt },
    status: { type: GraphQLString }, 
    startedAt: { type: GraphQLString },
    submittedAt: { type: GraphQLString },
    score: { type: GraphQLFloat },
    timeTakenSec: { type: GraphQLInt },
    answers: { type: new GraphQLList(StudentAnswerType) }, 
  }),
});

module.exports = StudentExamType;
