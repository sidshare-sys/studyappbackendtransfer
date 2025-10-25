const { GraphQLObjectType, GraphQLString, GraphQLBoolean, GraphQLInt } = require('graphql');

const StartExamResponseType = new GraphQLObjectType({
  name: 'StartExamResponse',
  description: 'Response type for starting an exam',
  fields: () => ({
    success: {
      type: GraphQLBoolean,
      description: 'Whether the exam was started successfully'
    },
    message: {
      type: GraphQLString,
      description: 'Response message'
    },
    studentExamId: {
      type: GraphQLInt,
      description: 'ID of the created student exam record'
    },
    startedAt: {
      type: GraphQLString,
      description: 'Timestamp when the exam was started'
    },
    status: {
      type: GraphQLString,
      description: 'Current status of the exam (RUNNING)'
    }
  })
});

module.exports = StartExamResponseType;