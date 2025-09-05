const {
  GraphQLObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLList,
} = require("graphql");
const ExamPackageCountryType = require("./ExamPackageCountryType");

const ExamPackageType = new GraphQLObjectType({
  name: "ExamPackage",
  fields: () => ({
    id: { type: GraphQLInt },
    name: { type: GraphQLString },
    description: { type: GraphQLString },
    applicableGrades: { type: GraphQLString }, // JSON string
    subjects: { type: GraphQLString }, // JSON string
    examType: { type: GraphQLString },
    questionTypes: { type: GraphQLString }, // JSON string
    totalQuestions: { type: GraphQLInt },
    duration: { type: GraphQLInt },
    markingScheme: { type: GraphQLString }, // JSON string
    languageOptions: { type: GraphQLString }, // JSON string
    countries: { type: new GraphQLList(ExamPackageCountryType) },
  }),
});

module.exports = ExamPackageType;
