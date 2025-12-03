const { GraphQLList, GraphQLInt, GraphQLString, GraphQLBoolean } = require("graphql");
const { CountryClassLevel, Country, User } = require("../models");
const CountryClassLevelType = require("../types/CountryClassLevelType");

const getCountryClassLevels = {
  type: new GraphQLList(CountryClassLevelType),
  args: {
    countryId: { type: GraphQLInt },
    countryName: { type: GraphQLString },
    onlyActive: { type: GraphQLBoolean },
  },
  async resolve(_, { countryId, countryName, onlyActive = false }) {
    let cid = countryId;
    if (!cid && countryName) {
      const c = await Country.findOne({ where: { name: countryName } });
      cid = c ? c.id : null;
    }
    if (!cid) throw new Error("countryId or valid countryName is required");
    const where = { countryId: cid };
    if (onlyActive) where.isActive = true;
    return CountryClassLevel.findAll({ where, order: [["value", "ASC"]] });
  },
};

const getClassDropdownByCountry = {
  type: new GraphQLList(CountryClassLevelType),
  args: {
    countryId: { type: GraphQLInt },
    countryName: { type: GraphQLString },
  },
  async resolve(_, { countryId, countryName }) {
    let cid = countryId;
    if (!cid && countryName) {
      const c = await Country.findOne({ where: { name: countryName } });
      cid = c ? c.id : null;
    }
    if (!cid) throw new Error("countryId or valid countryName is required");
    const rows = await CountryClassLevel.findAll({ where: { countryId: cid, isActive: true }, order: [["value", "ASC"]] });
    if (rows.length) return rows;
    const defaults = Array.from({ length: 12 }, (_, i) => ({ countryId: cid, value: i + 1, title: `Class ${i + 1}`, isActive: true }));
    return defaults;
  },
};

module.exports = { getCountryClassLevels, getClassDropdownByCountry };

const getClassTitleByStudentId = {
  type: CountryClassLevelType,
  args: {
    studentId: { type: GraphQLInt },
  },
  async resolve(_, { studentId }) {
    const user = await User.findByPk(studentId);
    if (!user) throw new Error("User not found");
    const m = String(user.class || "").match(/\d+/);
    const v = m ? Number(m[0]) : null;
    if (!Number.isInteger(v) || v < 1 || v > 12) throw new Error("Invalid user class");
    const c = await Country.findOne({ where: { name: user.country } });
    const cid = c ? c.id : null;
    if (!cid) return { value: v, title: `Class ${v}`, isActive: true };
    const row = await CountryClassLevel.findOne({ where: { countryId: cid, value: v } });
    if (row) return row;
    return { countryId: cid, value: v, title: `Class ${v}`, isActive: true };
  },
};

module.exports.getClassTitleByStudentId = getClassTitleByStudentId;
