const {
  GraphQLInputObjectType,
  GraphQLString,
  GraphQLNonNull,
  GraphQLInt,
} = require("graphql");

const SubTopicInputType = new GraphQLInputObjectType({
  name: "SubTopicInput",
  fields: {
    main_topic_id: { type: new GraphQLNonNull(GraphQLInt) },
    title: { type: new GraphQLNonNull(GraphQLString) },
    content: { type: GraphQLString },
    position: { type: GraphQLInt },
  },
});

module.exports = SubTopicInputType;