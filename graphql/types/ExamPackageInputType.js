const {
  GraphQLInputObjectType,
  GraphQLString,
  GraphQLInt,
  GraphQLList,
  GraphQLBoolean,
} = require("graphql");


const MarkingSchemeInputType = new GraphQLInputObjectType({
  name: "MarkingSchemeInput",
  fields: () => ({
    perQuestion: { type: GraphQLInt },
    negative: { type: GraphQLBoolean },
  }),
});


const ExamPackageInputType = new GraphQLInputObjectType({
  name: "ExamPackageInput",
  fields: () => ({
    name: { type: GraphQLString },
    description: { type: GraphQLString },
   applicableGrades: { type: new GraphQLList(GraphQLInt) },
    subjects: { type: GraphQLString },
    examType: { type: GraphQLString },
    questionTypes: { type: new GraphQLList(GraphQLString) },    
    totalQuestions: { type: GraphQLInt },
    duration: { type: GraphQLInt },
    markingScheme: { type: MarkingSchemeInputType },            
    languageOptions: { type: new GraphQLList(GraphQLString) },  
  }),
});

module.exports = ExamPackageInputType;
