const {
  GraphQLObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLList,
  GraphQLBoolean,
} = require("graphql");
const ExamPackageCountryType = require("./ExamPackageCountryType");

// Nested type for MarkingScheme
const MarkingSchemeType = new GraphQLObjectType({
  name: "MarkingScheme",
  fields: () => ({
    perQuestion: { type: GraphQLInt },
    negative: { type: GraphQLBoolean },
  }),
});

const ExamPackageType = new GraphQLObjectType({
  name: "ExamPackage",
  fields: () => ({
    id: { type: GraphQLInt },
    name: { type: GraphQLString },
    description: { type: GraphQLString },
    applicableGrades: { type: new GraphQLList(GraphQLString) }, // array
    subjects: { type: new GraphQLList(GraphQLString) },         // array
    examType: { type: GraphQLString },
    questionTypes: { type: new GraphQLList(GraphQLString) },    // array
    totalQuestions: { type: GraphQLInt },
    duration: { type: GraphQLInt },
    markingScheme: { type: MarkingSchemeType },                 // nested object
    languageOptions: { type: new GraphQLList(GraphQLString) },  // array
    countries: { type: new GraphQLList(ExamPackageCountryType) },
    createdAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
  }),
});

module.exports = ExamPackageType;
