const { GraphQLString } = require("graphql");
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

module.exports = { AddCountry };