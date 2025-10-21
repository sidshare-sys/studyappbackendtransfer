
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
    country: { type: GraphQLString },
    class: { type: GraphQLString },
    questions: { type: new GraphQLList(QuestionType) }, // relation
  }),
});

module.exports = ExamType;
