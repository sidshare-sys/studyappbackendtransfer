const {
  GraphQLObjectType,
  GraphQLID,
  GraphQLString,
  GraphQLInt,
  GraphQLBoolean,
} = require('graphql');

const PresetQuestionType = new GraphQLObjectType({
  name: 'PresetQuestion',
  fields: () => ({
    id: { type: GraphQLID },
    questionText: { type: GraphQLString },
    answerText: { type: GraphQLString },
    category: { type: GraphQLString },
    position: { type: GraphQLInt },
    isActive: { type: GraphQLBoolean },
    createdAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
  }),
});

module.exports = PresetQuestionType;