const { GraphQLObjectType, GraphQLInt, GraphQLString, GraphQLBoolean } = require("graphql");

const ZoneType = new GraphQLObjectType({
  name: "Zone",
  fields: () => ({
    id: { type: GraphQLInt },
    countryId: { type: GraphQLInt },
    zoneNumber: { type: GraphQLInt },
    name: { type: GraphQLString },
    isActive: { type: GraphQLBoolean },
    createdAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
  }),
});

module.exports = ZoneType;
