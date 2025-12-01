const {
  GraphQLObjectType,
  GraphQLInt,
  GraphQLFloat,
  GraphQLString,
  GraphQLBoolean,
} = require("graphql");
const CountryType = require("./CountryType");

const ExamPackageCountryType = new GraphQLObjectType({
  name: "ExamPackageCountry",
  fields: () => ({
    id: { type: GraphQLInt },
    examPackageId: { type: GraphQLInt },
    countryId: { type: GraphQLInt },
    zoneId: { type: GraphQLInt },
    price: { type: GraphQLFloat },
    startDateTime: { type: GraphQLString },
    endDateTime: { type: GraphQLString },
    validity: { type: GraphQLInt },
    isActive: { type: GraphQLBoolean },
    country: { type: CountryType },
  }),
});

module.exports = ExamPackageCountryType;
