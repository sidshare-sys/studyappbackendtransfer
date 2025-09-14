const {
  GraphQLInputObjectType,
  GraphQLString,
  GraphQLNonNull,
  GraphQLInt,
} = require("graphql");

const MainTopicInputType = new GraphQLInputObjectType({
  name: "MainTopicInput",
  fields: {
    subject_id: { type: new GraphQLNonNull(GraphQLInt) },
    title: { type: new GraphQLNonNull(GraphQLString) },
    content: { type: GraphQLString },
    position: { type: GraphQLInt },
  },
});

module.exports = MainTopicInputType;