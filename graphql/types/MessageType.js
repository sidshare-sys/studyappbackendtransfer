const { GraphQLObjectType, GraphQLString ,GraphQLBoolean} = require("graphql");

const MessageType = new GraphQLObjectType({
  name: "Message",
  fields: () => ({
    message: { type: GraphQLString },
     success: { type: GraphQLBoolean },
  }),
});
module.exports = MessageType;