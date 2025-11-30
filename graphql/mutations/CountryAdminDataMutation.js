const { GraphQLObjectType, GraphQLInt, GraphQLString, GraphQLBoolean, GraphQLNonNull } = require('graphql');
const { CountryAdminData } = require('../models');
const CountryAdminDataType = require('../types/CountryAdminDataType');

const UpsertCountryAdminDataResponse = new GraphQLObjectType({
  name: 'UpsertCountryAdminDataResponse',
  fields: () => ({
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    data: { type: CountryAdminDataType }
  })
});

const UpsertCountryAdminData = {
  type: UpsertCountryAdminDataResponse,
  args: {
    countryId: { type: new GraphQLNonNull(GraphQLInt) },
    blLabel: { type: GraphQLString },
    blValue: { type: GraphQLString },
    tinLabel: { type: GraphQLString },
    tinValue: { type: GraphQLString },
    businessIdLabel: { type: GraphQLString },
    businessIdValue: { type: GraphQLString }
  },
  resolve: async (_, args) => {
    try {
      const existing = await CountryAdminData.findOne({ where: { countryId: args.countryId } });
      let row;
      if (existing) {
        await existing.update({
          blLabel: args.blLabel ?? existing.blLabel,
          blValue: args.blValue ?? existing.blValue,
          tinLabel: args.tinLabel ?? existing.tinLabel,
          tinValue: args.tinValue ?? existing.tinValue,
          businessIdLabel: args.businessIdLabel ?? existing.businessIdLabel,
          businessIdValue: args.businessIdValue ?? existing.businessIdValue
        });
        row = existing;
      } else {
        row = await CountryAdminData.create({
          countryId: args.countryId,
          blLabel: args.blLabel || null,
          blValue: args.blValue || null,
          tinLabel: args.tinLabel || null,
          tinValue: args.tinValue || null,
          businessIdLabel: args.businessIdLabel || null,
          businessIdValue: args.businessIdValue || null
        });
      }
      return { success: true, message: 'Country admin data saved', data: row };
    } catch (e) {
      return { success: false, message: e.message, data: null };
    }
  }
};

module.exports = { UpsertCountryAdminData };

