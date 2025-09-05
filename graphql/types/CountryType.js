const {
  GraphQLObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLFloat,
} = require("graphql");
const { GraphQLJSON } = require("graphql-type-json");

const CountryType = new GraphQLObjectType({
  name: "Country",
  fields: () => ({
    id: { type: GraphQLInt },
    name: { type: GraphQLString },
    code: { type: GraphQLString },
    price: { type: GraphQLFloat },
    currency: { type: GraphQLJSON },
    flag: { type: GraphQLString },
    isoCode: { type: GraphQLString },
  }),
});

module.exports = CountryType;
