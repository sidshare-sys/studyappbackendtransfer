const {
  GraphQLObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLList,
  GraphQLBoolean,
} = require("graphql");
const ExamPackageCountryType = require("./ExamPackageCountryType");
const MarkingSchemeType = new GraphQLObjectType({
  name: "MarkingSchemeR",
  fields: () => ({
    perQuestion: { type: GraphQLInt },
    negative: { type: GraphQLBoolean },
  }),
});

const ExamPakageResponseType = new GraphQLObjectType({
  name: "ExamPackageR",
  fields: () => ({
    id: { type: GraphQLInt },
    name: { type: GraphQLString },
    description: { type: GraphQLString },
   applicableGrades: { type: GraphQLInt},
    subjects: { type: GraphQLString },
    examType: { type: GraphQLString },
    // questionTypes: { type: new GraphQLList(GraphQLString) },
    questionTypes: {
      type: new GraphQLList(GraphQLString),
      resolve(parent) {
        if (!parent.questionTypes) return []; // 👈 ensure always array
        return Array.isArray(parent.questionTypes)
          ? parent.questionTypes
          : JSON.parse(parent.questionTypes || "[]");
      },
    },
    totalQuestions: { type: GraphQLInt },
    duration: { type: GraphQLInt },
    markingScheme: { type: MarkingSchemeType },
    // languageOptions: { type: new GraphQLList(GraphQLString) },
    languageOptions: {
      type: new GraphQLList(GraphQLString),
      resolve(parent) {
        if (!parent.languageOptions) return []; // 👈 ensure always array
        return Array.isArray(parent.languageOptions)
          ? parent.languageOptions
          : JSON.parse(parent.languageOptions || "[]");
      },
    },
    countries: { type: new GraphQLList(ExamPackageCountryType) },
    examStatus: {
      type: GraphQLString,
      description:
        "Static or dynamic status of the exam (upcoming, completed, failed)",
    },
    examid:{type:GraphQLInt},
    createdAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
  }),
});

module.exports = ExamPakageResponseType;
