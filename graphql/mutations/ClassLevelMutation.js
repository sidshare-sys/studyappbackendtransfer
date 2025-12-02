const { GraphQLObjectType, GraphQLBoolean, GraphQLString, GraphQLInt, GraphQLList } = require("graphql");
const { CountryClassLevel } = require("../models");
const CountryClassLevelType = require("../types/CountryClassLevelType");
const CountryClassLevelInputType = require("../types/CountryClassLevelInputType");

const CountryClassLevelUpsertResponse = new GraphQLObjectType({
  name: "CountryClassLevelUpsertResponse",
  fields: () => ({
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    rows: { type: new GraphQLList(CountryClassLevelType) },
  }),
});

const BulkUpsertCountryClassLevels = {
  type: CountryClassLevelUpsertResponse,
  args: {
    countryId: { type: GraphQLInt },
    items: { type: new GraphQLList(CountryClassLevelInputType) },
  },
  async resolve(_, { countryId, items }) {
    if (!countryId) throw new Error("countryId is required");
    const rows = [];
    const seen = new Set();
    for (const it of items || []) {
      const v = Number(it.value);
      if (!Number.isInteger(v) || v < 1 || v > 12) continue;
      if (seen.has(v)) continue;
      seen.add(v);
      const payload = { countryId, value: v, title: it.title || `Class ${v}`, isActive: it.isActive !== false };
      const existing = await CountryClassLevel.findOne({ where: { countryId, value: v } });
      if (existing) {
        await existing.update(payload);
        rows.push(existing);
      } else {
        const created = await CountryClassLevel.create(payload);
        rows.push(created);
      }
    }
    const updatedRows = await CountryClassLevel.findAll({ where: { countryId }, order: [["value", "ASC"]] });
    return { success: true, message: "Upserted class levels", rows: updatedRows };
  },
};

module.exports = { BulkUpsertCountryClassLevels };

