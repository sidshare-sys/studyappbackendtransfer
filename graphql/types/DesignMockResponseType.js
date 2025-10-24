const { GraphQLObjectType, GraphQLBoolean, GraphQLInt, GraphQLString } = require("graphql");
const DesignMockType = require("./DesignMockType");

const DesignMockResponseType = new GraphQLObjectType({
  name: "DesignMockResponse",
  fields: () => ({
    success: { type: GraphQLBoolean },
    examId: { type: GraphQLInt },
    message: { type: GraphQLString },
    data: { type: DesignMockType },
  }),
});

module.exports = DesignMockResponseType;
