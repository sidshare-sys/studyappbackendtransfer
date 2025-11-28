const {
  GraphQLInputObjectType,
  GraphQLInt,
  GraphQLFloat,
  GraphQLString,
  GraphQLBoolean,
} = require("graphql");

const ExamPackageCountryInputType = new GraphQLInputObjectType({
  name: "ExamPackageCountryInput",
  fields: () => ({
    examPackageId: { type: GraphQLInt },
    countryId: { type: GraphQLInt },
    zoneId: { type: GraphQLInt },
    price: { type: GraphQLFloat },
    startDateTime: { type: GraphQLString },
    endDateTime: { type: GraphQLString },
    validity: { type: GraphQLInt },
    isActive: { type: GraphQLBoolean },
  }),
});

module.exports = ExamPackageCountryInputType;
