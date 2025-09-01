const { GraphQLList } = require("graphql");
const CountryType = require("../types/CountryType");
const { Country } = require("../models");

const getAllCountries = {
  type: new GraphQLList(CountryType),
  resolve: async () => {
    try {
      return await Country.findAll({
        order: [["name", "ASC"]], // 👈 A to Z by name
      });
    } catch (error) {
      throw new Error(error.message);
    }
  },
};

module.exports = { getAllCountries };
