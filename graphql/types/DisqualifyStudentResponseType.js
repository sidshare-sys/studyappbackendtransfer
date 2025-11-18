const {
  GraphQLObjectType,
  GraphQLString,
  GraphQLBoolean,
} = require("graphql");
const DisqualifiedStudentType = require("./DisqualifiedStudentType");

const DisqualifyStudentResponseType = new GraphQLObjectType({
  name: "DisqualifyStudentResponse",
  fields: () => ({
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    data: { type: DisqualifiedStudentType },
  }),
});

module.exports = DisqualifyStudentResponseType;