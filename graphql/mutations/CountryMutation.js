const { GraphQLString, GraphQLInt, GraphQLFloat } = require("graphql");
const { Country } = require("../models");
const CountryType = require("../types/CountryType");

const AddCountry = {
  type: CountryType,
  args: {
    name: { type: GraphQLString },
    code: { type: GraphQLString },
    price: { type: GraphQLFloat },
  },
  async resolve(_, { name, code, price }) {
    const existing = await Country.findOne({ where: { code } });
    if (existing) throw new Error("Country code already exists");

    const country = await Country.create({ name, code, price });
    return country;
  },
};

const DeleteCountry = {
  type: GraphQLString,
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

const UpdateCountry = {
  type: CountryType,
  args: {
    id: { type: GraphQLInt },
    name: { type: GraphQLString },
    code: { type: GraphQLString },
    price: { type: GraphQLFloat },
  },
  async resolve(_, { id, name, code, price }) {
    const country = await Country.findByPk(id);
    if (!country) throw new Error("Country not found");
    if (name !== undefined) country.name = name;
    if (code !== undefined) country.code = code;
    if (price !== undefined) country.price = price;
    await country.save();
    return country;
  },
};

module.exports = { AddCountry, DeleteCountry, UpdateCountry };
