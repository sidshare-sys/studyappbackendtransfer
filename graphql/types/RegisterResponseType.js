const {
  GraphQLObjectType,
  GraphQLString,
  GraphQLBoolean,
} = require("graphql");

const UserType = require("./UserType");

const RegisterResponseType = new GraphQLObjectType({
  name: "RegisterResponse",
  fields: () => ({
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    user: { type: UserType }, 
  }),
});

module.exports = RegisterResponseType;
