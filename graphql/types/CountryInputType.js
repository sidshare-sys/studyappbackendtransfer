// graphql/types/CountryInputType.js
const {
  GraphQLInputObjectType,
  GraphQLString,
  GraphQLFloat,
} = require("graphql");

const CountryInputType = new GraphQLInputObjectType({
  name: "CountryInput",
  fields: () => ({
    code: { type: GraphQLString }, // required to find existing
    currency: { type: GraphQLString }, // JSON string
    flag: { type: GraphQLString },
    isoCode: { type: GraphQLString },
    // optional, in case you want to update price later
    price: { type: GraphQLFloat },
  }),
});

module.exports = CountryInputType;
