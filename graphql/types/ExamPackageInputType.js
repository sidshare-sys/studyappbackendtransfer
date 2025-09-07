const {
  GraphQLInputObjectType,
  GraphQLString,
  GraphQLInt,
  GraphQLList,
  GraphQLBoolean,
} = require("graphql");

// Nested input type for marking scheme
const MarkingSchemeInputType = new GraphQLInputObjectType({
  name: "MarkingSchemeInput",
  fields: () => ({
    perQuestion: { type: GraphQLInt },
    negative: { type: GraphQLBoolean },
  }),
});

// Main input type for Exam Package
const ExamPackageInputType = new GraphQLInputObjectType({
  name: "ExamPackageInput",
  fields: () => ({
    name: { type: GraphQLString },
    description: { type: GraphQLString },
    applicableGrades: { type: new GraphQLList(GraphQLString) }, // array of strings
    subjects: { type: new GraphQLList(GraphQLString) },          // array of strings
    examType: { type: GraphQLString },
    questionTypes: { type: new GraphQLList(GraphQLString) },     // array of strings
    totalQuestions: { type: GraphQLInt },
    duration: { type: GraphQLInt },
    markingScheme: { type: MarkingSchemeInputType },             // nested object
    languageOptions: { type: new GraphQLList(GraphQLString) },   // array of strings
  }),
});

module.exports = ExamPackageInputType;
