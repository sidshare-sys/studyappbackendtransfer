const { GraphQLObjectType, GraphQLList, GraphQLInt, GraphQLString, GraphQLBoolean } = require('graphql');
const { CountryAdminData, Country } = require('../models');
const CountryAdminDataType = require('../types/CountryAdminDataType');
const { Op } = require('sequelize');

const CountryAdminDataListResponse = new GraphQLObjectType({
  name: 'CountryAdminDataListResponse',
  fields: () => ({
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    rows: { type: new GraphQLList(CountryAdminDataType) },
    count: { type: GraphQLInt }
  })
});

const getCountryAdminDataList = {
  type: CountryAdminDataListResponse,
  args: {
    search: { type: GraphQLString },
    limit: { type: GraphQLInt },
    offset: { type: GraphQLInt }
  },
  resolve: async (_, { search, limit = 10, offset = 0 }) => {
    try {
      const whereCountry = {};
      if (search && search.trim()) {
        const s = `%${search.trim()}%`;
        whereCountry.name = { [Op.like]: s };
      }

      // Optimized query - only fetch required fields
      const { rows: countries, count } = await Country.findAndCountAll({
        where: whereCountry,
        attributes: ['id', 'name', 'code', 'price', 'currency', 'flag', 'isoCode'],
        include: [{
          model: CountryAdminData,
          as: 'adminData',
          attributes: ['countryId', 'blLabel', 'blValue', 'tinLabel', 'tinValue', 'businessIdLabel', 'businessIdValue'],
          required: false
        }],
        order: [['name', 'ASC']],
        limit,
        offset,
        distinct: true
      });

      const rows = countries.map(c => {
        const name = c.name;
        const d = c.adminData || {};
        return {
          countryId: c.id,
          blLabel: d.blLabel ?? 'B.L. No:',
          blValue: d.blValue ?? (name === 'Tanzania' ? '20000102841' : null),
          tinLabel: d.tinLabel ?? `TIN Number (${name})`,
          tinValue: d.tinValue ?? (name === 'Tanzania' ? '190321045' : null),
          businessIdLabel: d.businessIdLabel ?? '(Finland)',
          businessIdValue: d.businessIdValue ?? '3531516-8',
          country: c
        };
      });

      return { success: true, message: 'Fetched country admin data', rows, count };
    } catch (e) {
      return { success: false, message: e.message, rows: [], count: 0 };
    }
  }
};

const getCountryAdminDataByCountry = {
  type: CountryAdminDataType,
  args: { countryId: { type: GraphQLInt } },
  resolve: async (_, { countryId }) => {
    if (!countryId) return null;
    
    // Optimized query - only fetch required fields
    const row = await CountryAdminData.findOne({
      where: { countryId },
      attributes: ['countryId', 'blLabel', 'blValue', 'tinLabel', 'tinValue', 'businessIdLabel', 'businessIdValue'],
      include: [{
        model: Country,
        as: 'country',
        attributes: ['id', 'name', 'code', 'price', 'currency', 'flag', 'isoCode']
      }]
    });
    
    if (row) return row;

    // If no admin data exists, fetch country and return defaults
    const country = await Country.findByPk(countryId, {
      attributes: ['id', 'name', 'code', 'price', 'currency', 'flag', 'isoCode']
    });
    
    if (!country) return null;

    const name = country.name;
    return {
      countryId,
      blLabel: 'B.L. No:',
      blValue: name === 'Tanzania' ? '20000102841' : null,
      tinLabel: `TIN Number (${name})`,
      tinValue: name === 'Tanzania' ? '190321045' : null,
      businessIdLabel: '(Finland)',
      businessIdValue: '3531516-8',
      country
    };
  }
};

module.exports = { getCountryAdminDataList, getCountryAdminDataByCountry };
