const { GraphQLObjectType, GraphQLInt, GraphQLString, GraphQLList } = require("graphql");

const AdminType = new GraphQLObjectType({
  name: "Admin",
  fields: () => ({
    id: { type: GraphQLInt },
    username: { type: GraphQLString },
    role: { type: GraphQLString },
    privileges: { type: new GraphQLList(GraphQLString) },
  }),
});

module.exports = AdminType;
