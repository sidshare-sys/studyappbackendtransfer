const { GraphQLList, GraphQLString, GraphQLInt } = require("graphql");
const { Op } = require("sequelize");
const CountryType = require("../types/CountryType");
const { Country } = require("../models");

const getAllCountries = {
  type: new GraphQLList(CountryType),
  args: {
    search: { type: GraphQLString },
    limit: { type: GraphQLInt },
    offset: { type: GraphQLInt },
  },
  resolve: async (_, { search, limit = 10, offset = 0 }) => {
    try {
      const where = {};
      if (search) {
        where.name = { [Op.like]: `%${search}%` };
      }

      return await Country.findAll({
        where,
        order: [["name", "ASC"]],
        limit,
        offset,
      });
    } catch (error) {
      throw new Error(error.message);
    }
  },
};

module.exports = { getAllCountries };
