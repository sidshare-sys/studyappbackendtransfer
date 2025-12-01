
const {
  GraphQLObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLBoolean,
  GraphQLList,
} = require("graphql");
const QuestionType = require("./QuestionType");

const ExamType = new GraphQLObjectType({
  name: "Exam",
  fields: () => ({
    id: { type: GraphQLInt },
    packageId: { type: GraphQLInt },
    title: { type: GraphQLString },
    examType: { type: GraphQLString }, // ENUM as string
    duration: { type: GraphQLInt },
    totalMarks: { type: GraphQLInt },
    published: { type: GraphQLBoolean },
    showAnswerkey: { type: GraphQLBoolean },
    showCertificate: { type: GraphQLBoolean },
    certificateDeclareDate: { type: GraphQLString },
    country: { type: GraphQLString },
    class: { type: GraphQLString },
    examDate: { type: GraphQLString }, // Date field
    examTime: { type: GraphQLString }, // Time field
    zoneId: { type: GraphQLInt },
    questions: { type: new GraphQLList(QuestionType) }, // relation
  }),
});

module.exports = ExamType;
