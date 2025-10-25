const { GraphQLInputObjectType, GraphQLInt, GraphQLNonNull } = require('graphql');

const StartExamInputType = new GraphQLInputObjectType({
  name: 'StartExamInput',
  description: 'Input type for starting an exam',
  fields: () => ({
    examId: {
      type: new GraphQLNonNull(GraphQLInt),
      description: 'ID of the exam to start'
    },
    studentId: {
      type: new GraphQLNonNull(GraphQLInt),
      description: 'ID of the student starting the exam'
    }
  })
});

module.exports = StartExamInputType;