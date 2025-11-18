const {
  GraphQLInputObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLNonNull,
} = require("graphql");

const DisqualifyStudentInputType = new GraphQLInputObjectType({
  name: "DisqualifyStudentInput",
  fields: () => ({
    studentId: { type: new GraphQLNonNull(GraphQLInt) },
    examId: { type: new GraphQLNonNull(GraphQLInt) },
    reason: { type: new GraphQLNonNull(GraphQLString) },
  }),
});

module.exports = DisqualifyStudentInputType;