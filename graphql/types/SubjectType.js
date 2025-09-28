const {
  GraphQLObjectType,
  GraphQLString,
  GraphQLID,
  GraphQLList,
  GraphQLInt,
} = require("graphql");

const SubjectType = new GraphQLObjectType({
  name: "Subject",
  fields: () => {
    const MainTopicType = require("./MainTopicType");
    
    return {
      id: { type: GraphQLID },
      title: { type: GraphQLString },
      description: { type: GraphQLString },
       grade: { type:GraphQLInt },
      created_at: { type: GraphQLString },
      mainTopics: {
        type: new GraphQLList(MainTopicType),
        resolve(parent, args) {
          return parent.mainTopics;
        },
      },
    };
  },
});

module.exports = SubjectType;