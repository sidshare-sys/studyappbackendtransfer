const {
  GraphQLInputObjectType,
  GraphQLString,
  GraphQLInt,
} = require("graphql");

const ExamPackageInputType = new GraphQLInputObjectType({
  name: "ExamPackageInput",
  fields: () => ({
    name: { type: GraphQLString },
    description: { type: GraphQLString },
    applicableGrades: { type: GraphQLString }, // JSON string
    subjects: { type: GraphQLString },
    examType: { type: GraphQLString },
    questionTypes: { type: GraphQLString },
    totalQuestions: { type: GraphQLInt },
    duration: { type: GraphQLInt },
    markingScheme: { type: GraphQLString },
    languageOptions: { type: GraphQLString },
  }),
});

module.exports = ExamPackageInputType;
