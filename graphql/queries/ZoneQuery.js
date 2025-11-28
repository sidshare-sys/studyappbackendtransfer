const { GraphQLList, GraphQLInt, GraphQLString, GraphQLBoolean } = require("graphql");
const { Zone, Country } = require("../models");
const { Op } = require("sequelize");
const ZoneType = require("../types/ZoneType");

const getZonesByCountry = {
  type: new GraphQLList(ZoneType),
  args: {
    countryId: { type: GraphQLInt },
    countryName: { type: GraphQLString },
    onlyActive: { type: GraphQLBoolean },
    search: { type: GraphQLString },
    startsWith: { type: GraphQLString },
  },
  async resolve(_, { countryId, countryName, onlyActive = true, search, startsWith }) {
    let resolvedCountryId = countryId;
    if (!resolvedCountryId && countryName) {
      const c = await Country.findOne({ where: { name: countryName } });
      resolvedCountryId = c ? c.id : null;
    }
    if (!resolvedCountryId) throw new Error("countryId or valid countryName is required");

    const where = { countryId: resolvedCountryId };
    if (onlyActive) where.isActive = true;

    const andConds = [];
    if (search) andConds.push({ name: { [Op.like]: `%${search}%` } });
    if (startsWith) andConds.push({ name: { [Op.like]: `${startsWith}%` } });
    if (andConds.length) where[Op.and] = andConds;

    return Zone.findAll({ where, order: [["name", "ASC"]] });
  },
};

module.exports = { getZonesByCountry };
