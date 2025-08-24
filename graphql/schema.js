const { GraphQLSchema, GraphQLObjectType } = require("graphql");
const { Register, Login, VerifyOtp } = require("./mutations/AuthMutation");
const { AdminLogin } = require("./mutations/AdminMutation");
const { verify } = require("jsonwebtoken");

const Mutation = new GraphQLObjectType({
  name: "Mutation",
  fields: {
    register: Register,
    login: Login,
    adminLogin: AdminLogin,
    verifyotp: VerifyOtp,
  },
});

const RootQuery = new GraphQLObjectType({
  name: "Query",
  fields: {
    hello: {
      type: require("graphql").GraphQLString,
      resolve: () => "Hello GraphQL!",
    },
  },
});

module.exports = new GraphQLSchema({
  query: RootQuery,
  mutation: Mutation,
});
