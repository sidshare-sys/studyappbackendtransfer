const { GraphQLObjectType, GraphQLInt, GraphQLString } = require('graphql');
const CountryType = require('./CountryType');

const CountryAdminDataType = new GraphQLObjectType({
  name: 'CountryAdminData',
  fields: () => ({
    countryId: { type: GraphQLInt },
    blLabel: { type: GraphQLString },
    blValue: { type: GraphQLString },
    tinLabel: { type: GraphQLString },
    tinValue: { type: GraphQLString },
    businessIdLabel: { type: GraphQLString },
    businessIdValue: { type: GraphQLString },
    country: { type: CountryType }
  })
});

module.exports = CountryAdminDataType;

