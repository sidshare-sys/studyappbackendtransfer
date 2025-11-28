const { GraphQLObjectType, GraphQLInt, GraphQLString, GraphQLBoolean } = require("graphql");

const SchoolType = new GraphQLObjectType({
  name: "School",
  fields: () => ({
    id: { type: GraphQLInt },
    zoneId: { type: GraphQLInt },
    name: { type: GraphQLString },
    description: { type: GraphQLString },
    isActive: { type: GraphQLBoolean },
    createdAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
  }),
});

module.exports = SchoolType;
