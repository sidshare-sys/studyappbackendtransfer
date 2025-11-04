const { GraphQLObjectType, GraphQLString, GraphQLBoolean, GraphQLInt } = require('graphql');

const AdminStartExamResponseType = new GraphQLObjectType({
  name: 'AdminStartExamResponse',
  description: 'Response type for admin starting an exam',
  fields: () => ({
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    adminExamId: { type: GraphQLInt },
    startedAt: { type: GraphQLString },
    status: { type: GraphQLString }
  })
});

module.exports = AdminStartExamResponseType;