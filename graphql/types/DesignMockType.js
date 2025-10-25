const { GraphQLObjectType, GraphQLString, GraphQLInt } = require("graphql");

const DesignMockType = new GraphQLObjectType({
  name: "DesignMock",
  fields: () => ({
    name: { type: GraphQLString },
    type: { type: GraphQLString },
    date: { type: GraphQLString },
    time: { type: GraphQLString },
    status: { type: GraphQLString },
    marks: { type: GraphQLInt },
    number: { type: GraphQLInt },
    result: { type: GraphQLString },
  }),
});

module.exports = DesignMockType;