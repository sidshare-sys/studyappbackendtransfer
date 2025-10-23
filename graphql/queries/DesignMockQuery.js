const { GraphQLInt, GraphQLNonNull } = require("graphql");
const DesignMockType = require("../types/DesignMockType");

// Returns static mock data; ignores userId except for accepting it as a param
const getUserDesignMock = {
  type: DesignMockType,
  args: {
    userId: { type: new GraphQLNonNull(GraphQLInt) },
  },
  async resolve(_, { userId }) {
    // Static single data for design purposes only
    return {
      name: "Mock Exam",
      type: "mock3",
      date: "2025-01-01",
      time: "10:00",
      status: "upcoming", // upcoming | completed
      marks: 100,
      number: 50,
      result: "pass", // pass | failed | disqualified
    };
  },
};

module.exports = { getUserDesignMock };