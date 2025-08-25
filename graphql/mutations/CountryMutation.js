const { GraphQLString, GraphQLInt } = require("graphql");
const Country = require("../models/Country");
const CountryType = require("../types/CountryType");

const AddCountry = {
  type: CountryType,
  args: {
    name: { type: GraphQLString },
    code: { type: GraphQLString },
  },
  async resolve(_, { name, code }) {
    // Optionally, check if country already exists
    const existing = await Country.findOne({ where: { code } });
    if (existing) throw new Error("Country code already exists");

    const country = await Country.create({ name, code });
    return country;
  },
};

const DeleteCountry = {
  type: GraphQLString, // Return a message
  args: {
    id: { type: GraphQLInt },
  },
  async resolve(_, { id }) {
    const country = await Country.findByPk(id);
    if (!country) throw new Error("Country not found");
    await country.destroy();
    return "Country deleted successfully";
  },
};

module.exports = { AddCountry, DeleteCountry };