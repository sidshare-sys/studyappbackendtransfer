const { GraphQLObjectType, GraphQLString, GraphQLInt, GraphQLBoolean } = require('graphql');

const ServerTimeZoneDiffType = new GraphQLObjectType({
  name: 'ServerTimeZoneDiff',
  fields: {
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    serverUtc12: { type: GraphQLString },
    serverIsoUtc: { type: GraphQLString },
    timezoneId: { type: GraphQLInt },
    timezoneName: { type: GraphQLString },
    timezoneLabel: { type: GraphQLString },
    zoneLocal12: { type: GraphQLString },
    zoneIso: { type: GraphQLString },
    diffMinutesFromUTC: { type: GraphQLInt },
    diffHuman: { type: GraphQLString },
  }
});

module.exports = ServerTimeZoneDiffType;