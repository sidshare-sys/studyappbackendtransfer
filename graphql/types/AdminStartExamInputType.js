const { GraphQLInputObjectType, GraphQLInt, GraphQLNonNull } = require('graphql');

const AdminStartExamInputType = new GraphQLInputObjectType({
  name: 'AdminStartExamInput',
  description: 'Input type for admin starting an exam',
  fields: () => ({
    examId: {
      type: new GraphQLNonNull(GraphQLInt),
      description: 'ID of the exam to start'
    }
  })
});

module.exports = AdminStartExamInputType;