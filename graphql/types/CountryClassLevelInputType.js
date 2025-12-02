const { GraphQLInputObjectType, GraphQLInt, GraphQLString, GraphQLBoolean } = require("graphql");

const CountryClassLevelInputType = new GraphQLInputObjectType({
  name: "CountryClassLevelInput",
  fields: () => ({
    value: { type: GraphQLInt },
    title: { type: GraphQLString },
    isActive: { type: GraphQLBoolean },
  }),
});

module.exports = CountryClassLevelInputType;

