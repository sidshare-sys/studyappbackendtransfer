const { GraphQLList } = require('graphql');
const db = require('../models');
const TimezoneType = require('../types/TimezoneType');

const getTimezones = {
  type: new GraphQLList(TimezoneType),
  resolve: async () => {
    return db.Timezone.findAll({ order: [['name', 'ASC']] });
  }
};

module.exports = { getTimezones };