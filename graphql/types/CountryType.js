const { GraphQLObjectType, GraphQLInt, GraphQLString } = require("graphql");

const CountryType = new GraphQLObjectType({
  name: "Country",
  fields: () => ({
    id: { type: GraphQLInt },
    name: { type: GraphQLString },
    code: { type: GraphQLString },
  }),
});

module.exports = CountryType;