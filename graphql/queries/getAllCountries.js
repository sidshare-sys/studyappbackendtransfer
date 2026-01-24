const {
  GraphQLList,
  GraphQLString,
  GraphQLInt,
  GraphQLObjectType,
} = require("graphql");
const { Op } = require("sequelize");
const CountryType = require("../types/CountryType");
const { Country } = require("../models");

// Define response type
const CountryListResponseType = new GraphQLObjectType({
  name: "CountryListResponse",
  fields: {
    rows: { type: new GraphQLList(CountryType) },
    count: { type: GraphQLInt },
  },
});

const getAllCountries = {
  type: CountryListResponseType,
  args: {
    search: {
      type: GraphQLString,
      description:
        "Search keyword to filter countries by name, code, or other attributes",
    },
    limit: {
      type: GraphQLInt,
      description: "Maximum number of countries to return (for pagination)",
    },
    offset: {
      type: GraphQLInt,
      description:
        "Number of records to skip before fetching results (for pagination)",
    },
  },
  resolve: async (_, { search, limit = 10, offset = 0 }) => {
    try {
      const where = {};
      if (search) {
        where[Op.or] = [
          { name: { [Op.like]: `%${search}%` } },
          { code: { [Op.like]: `%${search}%` } },
          { isoCode: { [Op.like]: `%${search}%` } }
        ];
      }

      // Optimized query - only fetch required fields
      const { rows, count } = await Country.findAndCountAll({
        where,
        attributes: ['id', 'name', 'code', 'price', 'currency', 'flag', 'isoCode'],
        order: [["name", "ASC"]],
        limit,
        offset,
      });

      return { rows, count };
    } catch (error) {
      throw new Error(error.message);
    }
  },
};

module.exports = { getAllCountries };
