const { GraphQLInt, GraphQLNonNull } = require("graphql");
const DesignMockResponseType = require("../types/DesignMockResponseType");

// Returns static mock response for design purposes
const getUserDesignMock = {
  type: DesignMockResponseType,
  args: {
    userId: { type: new GraphQLNonNull(GraphQLInt) },
  },
  async resolve(_, { userId }) {
    return {
      success: true,
      examId: 5,
      message: "Static design mock",
      data: {
        name: "Mock Exam",
        type: "mock3",
        date: "2025-01-01",
        time: "10:00",
        status: "upcoming", // upcoming | completed
        marks: 100,
        number: 50,
        result: "pass", // pass | failed | disqualified
      },
    };
  },
};

module.exports = { getUserDesignMock };