const { GraphQLList, GraphQLInt, GraphQLString, GraphQLBoolean } = require("graphql");
const { Zone, Country } = require("../models");
const ZoneType = require("../types/ZoneType");

const getZonesByCountry = {
  type: new GraphQLList(ZoneType),
  args: {
    countryId: { type: GraphQLInt },
    countryName: { type: GraphQLString },
    onlyActive: { type: GraphQLBoolean },
  },
  async resolve(_, { countryId, countryName, onlyActive = true }) {
    let resolvedCountryId = countryId;
    if (!resolvedCountryId && countryName) {
      const c = await Country.findOne({ where: { name: countryName } });
      resolvedCountryId = c ? c.id : null;
    }
    if (!resolvedCountryId) throw new Error("countryId or valid countryName is required");

    const where = { countryId: resolvedCountryId };
    if (onlyActive) where.isActive = true;

    return Zone.findAll({ where, order: [["zoneNumber", "ASC"]] });
  },
};

module.exports = { getZonesByCountry };
