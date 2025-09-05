const {
  GraphQLString,
  GraphQLInt,
  GraphQLFloat,
  GraphQLList,
} = require("graphql");
const { Country } = require("../models");
const CountryType = require("../types/CountryType");
const CountryInputType = require("../types/CountryInputType");

// Add Country
const AddCountry = {
  type: CountryType,
  args: {
    name: { type: GraphQLString },
    code: { type: GraphQLString },
    price: { type: GraphQLFloat },
    currency: { type: GraphQLString }, // accept stringified JSON
    flag: { type: GraphQLString },
    isoCode: { type: GraphQLString },
  },
  async resolve(_, { name, code, price, currency, flag, isoCode }) {
    const existing = await Country.findOne({ where: { code } });
    if (existing) throw new Error("Country code already exists");

    let currencyObj = null;
    if (currency) {
      try {
        currencyObj = JSON.parse(currency);
      } catch (e) {
        throw new Error("Invalid currency JSON");
      }
    }

    const country = await Country.create({
      name,
      code,
      price,
      currency: currencyObj,
      flag,
      isoCode,
    });
    return country;
  },
};

// Delete Country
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

// Update Country
const UpdateCountry = {
  type: CountryType,
  args: {
    id: { type: GraphQLInt },
    name: { type: GraphQLString },
    code: { type: GraphQLString },
    price: { type: GraphQLFloat },
    currency: { type: GraphQLString }, // still string arg
    flag: { type: GraphQLString },
    isoCode: { type: GraphQLString },
  },
  async resolve(_, { id, name, code, price, currency, flag, isoCode }) {
    const country = await Country.findByPk(id);
    if (!country) throw new Error("Country not found");

    if (name !== undefined) country.name = name;
    if (code !== undefined) country.code = code;
    if (price !== undefined) country.price = price;

    if (currency !== undefined) {
      if (currency) {
        try {
          country.currency = JSON.parse(currency);
        } catch (e) {
          throw new Error("Invalid currency JSON");
        }
      } else {
        country.currency = null;
      }
    }

    if (flag !== undefined) country.flag = flag;
    if (isoCode !== undefined) country.isoCode = isoCode;

    await country.save();
    return country;
  },
};

const BulkUpdateCountries = {
  type: new GraphQLList(CountryType),
  args: {
    countries: { type: new GraphQLList(CountryInputType) },
  },
  async resolve(_, { countries }) {
    const results = [];

    for (let data of countries) {
      const { code, currency, flag, isoCode } = data;
      let existing = await Country.findOne({ where: { code } });
      if (!existing) continue; // skip if country not found

      let currencyObj = currency;
      try {
        currencyObj = currency ? JSON.parse(currency) : null;
      } catch (e) {
        currencyObj = currency;
      }

      // only update extra fields
      if (currencyObj !== undefined) existing.currency = currencyObj;
      if (flag !== undefined) existing.flag = flag;
      if (isoCode !== undefined) existing.isoCode = isoCode;

      await existing.save();
      results.push(existing);
    }

    return results;
  },
};

module.exports = {
  AddCountry,
  DeleteCountry,
  UpdateCountry,
  BulkUpdateCountries,
};
