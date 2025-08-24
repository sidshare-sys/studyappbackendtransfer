const { GraphQLObjectType, GraphQLInt, GraphQLString } = require("graphql");

const AdminType = new GraphQLObjectType({
  name: "Admin",
  fields: () => ({
    id: { type: GraphQLInt },
    username: { type: GraphQLString },
  }),
});

module.exports = AdminType;
