const { GraphQLList, GraphQLInt, GraphQLString, GraphQLBoolean, GraphQLObjectType } = require("graphql");
const { Op } = require("sequelize");
const { School } = require("../models");
const SchoolType = require("../types/SchoolType");

const SchoolListResponseType = new GraphQLObjectType({
  name: "SchoolListResponse",
  fields: {
    rows: { type: new GraphQLList(SchoolType) },
    count: { type: GraphQLInt },
  },
});

const getSchoolsByZone = {
  type: new GraphQLList(SchoolType),
  args: {
    zoneId: { type: GraphQLInt },
    onlyActive: { type: GraphQLBoolean },
    search: { type: GraphQLString },
    startsWith: { type: GraphQLString },
  },
  async resolve(_, { zoneId, onlyActive = true, search, startsWith }) {
    if (!zoneId) throw new Error("zoneId is required");
    const where = { zoneId };
    if (onlyActive) where.isActive = true;
    const andConds = [];
    if (search) andConds.push({ name: { [Op.like]: `%${search}%` } });
    if (startsWith) andConds.push({ name: { [Op.like]: `${startsWith}%` } });
    if (andConds.length) where[Op.and] = andConds;
    return School.findAll({ where, order: [["name", "ASC"]] });
  },
};

const getSchoolsByZoneAdmin = {
  type: SchoolListResponseType,
  args: {
    zoneId: { type: GraphQLInt },
    search: { type: GraphQLString },
    startsWith: { type: GraphQLString },
    limit: { type: GraphQLInt },
    offset: { type: GraphQLInt },
  },
  async resolve(_, { zoneId, search, startsWith, limit = 10, offset = 0 }) {
    if (!zoneId) throw new Error("zoneId is required");
    const where = { zoneId };
    const andConds = [];
    if (search) andConds.push({ name: { [Op.like]: `%${search}%` } });
    if (startsWith) andConds.push({ name: { [Op.like]: `${startsWith}%` } });
    if (andConds.length) where[Op.and] = andConds;
    const { rows, count } = await School.findAndCountAll({
      where,
      order: [["name", "ASC"]],
      limit,
      offset,
    });
    return { rows, count };
  },
};

module.exports = { getSchoolsByZone, getSchoolsByZoneAdmin };
