const {
  GraphQLObjectType,
  GraphQLString,
  GraphQLID,
  GraphQLList,
  GraphQLInt,
} = require("graphql");

const MainTopicType = new GraphQLObjectType({
  name: "MainTopic",
  fields: () => {
    const SubTopicType = require("./SubTopicType");
    
    return {
      id: { type: GraphQLID },
      subject_id: { type: GraphQLInt },
      title: { type: GraphQLString },
      content: { type: GraphQLString },
      position: { type: GraphQLInt },
      created_at: { type: GraphQLString },
      subTopics: {
        type: new GraphQLList(SubTopicType),
        resolve(parent, args) {
          return parent.subTopics;
        },
      },
    };
  },
});

module.exports = MainTopicType;