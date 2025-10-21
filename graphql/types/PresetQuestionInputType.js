const {
  GraphQLInputObjectType,
  GraphQLString,
  GraphQLInt,
  GraphQLBoolean,
  GraphQLNonNull,
} = require('graphql');

const PresetQuestionInputType = new GraphQLInputObjectType({
  name: 'PresetQuestionInput',
  fields: () => ({
    questionText: { type: new GraphQLNonNull(GraphQLString) },
    answerText: { type: new GraphQLNonNull(GraphQLString) },
    category: { type: new GraphQLNonNull(GraphQLString) },
    position: { type: GraphQLInt },
    isActive: { type: GraphQLBoolean },
  }),
});

module.exports = PresetQuestionInputType;