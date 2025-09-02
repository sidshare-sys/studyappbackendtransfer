const {
  GraphQLObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLFloat,
} = require("graphql");

const CountryType = new GraphQLObjectType({
  name: "Country",
  fields: () => ({
    id: { type: GraphQLInt },
    name: { type: GraphQLString },
    code: { type: GraphQLString },
    price: { type: GraphQLFloat },
    currency: { type: GraphQLString },
    flag: { type: GraphQLString },
    isoCode: { type: GraphQLString },
  }),
});

module.exports = CountryType;
