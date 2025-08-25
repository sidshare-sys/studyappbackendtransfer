const { GraphQLSchema, GraphQLObjectType } = require("graphql");
const { Register, Login, VerifyOtp } = require("./mutations/AuthMutation");
const { AdminLogin } = require("./mutations/AdminMutation");
const { AddCountry } = require("./mutations/CountryMutation");
const CountryType = require("./types/CountryType");
const Country = require("./models/Country");
const { verify } = require("jsonwebtoken");

const Mutation = new GraphQLObjectType({
  name: "Mutation",
  fields: {
    register: Register,
    login: Login,
    adminLogin: AdminLogin,
    verifyotp: VerifyOtp,
    addCountry: AddCountry,
  },
});

const RootQuery = new GraphQLObjectType({
  name: "Query",
  fields: {
    hello: {
      type: require("graphql").GraphQLString,
      resolve: () => "Hello GraphQL!",
    },
    countries: {
      type: require("graphql").GraphQLList(CountryType),
      resolve: async () => {
        return await Country.findAll();
      },
    },
  },
});

module.exports = new GraphQLSchema({
  query: RootQuery,
  mutation: Mutation,
});
