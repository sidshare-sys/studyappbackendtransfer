const { GraphQLObjectType, GraphQLInt, GraphQLString, GraphQLBoolean } = require("graphql");
const CountryType = require("./CountryType");

const CountryClassLevelType = new GraphQLObjectType({
  name: "CountryClassLevel",
  fields: () => ({
    id: { type: GraphQLInt },
    countryId: { type: GraphQLInt },
    value: { type: GraphQLInt },
    title: { type: GraphQLString },
    isActive: { type: GraphQLBoolean },
    country: { type: CountryType },
  }),
});

module.exports = CountryClassLevelType;

