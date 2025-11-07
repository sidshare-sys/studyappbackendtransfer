const { GraphQLObjectType, GraphQLInt, GraphQLString } = require('graphql');

const TimezoneType = new GraphQLObjectType({
  name: 'Timezone',
  fields: {
    id: { type: GraphQLInt },
    name: { type: GraphQLString },
    label: { type: GraphQLString },
  }
});

module.exports = TimezoneType;