const {
  GraphQLObjectType,
  GraphQLString,
  GraphQLID,
  GraphQLInt,
} = require("graphql");

const SubTopicType = new GraphQLObjectType({
  name: "SubTopic",
  fields: () => ({
    id: { type: GraphQLID },
    main_topic_id: { type: GraphQLInt },
    title: { type: GraphQLString },
    content: { type: GraphQLString },
    position: { type: GraphQLInt },
    created_at: { type: GraphQLString },
  }),
});

module.exports = SubTopicType;