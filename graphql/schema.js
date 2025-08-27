const {
  GraphQLSchema,
  GraphQLObjectType,
  GraphQLList,
  GraphQLString,
} = require("graphql");
const { Register, Login, VerifyOtp,ForgotPassword,ResetPassword } = require("./mutations/AuthMutation");
const{  CreateOrder, 
  VerifyPayment }=require("./mutations/OrderMutation")
const { AdminLogin } = require("./mutations/AdminMutation");
const { AddCountry, DeleteCountry, UpdateCountry } = require("./mutations/CountryMutation");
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
    deleteCountry: DeleteCountry,
    updateCountry: UpdateCountry,
      CreateOrder, 
  VerifyPayment ,
  ForgotPassword,ResetPassword
  },
});

const RootQuery = new GraphQLObjectType({
  name: "Query",
  fields: {
    hello: {
      type: GraphQLString,
      resolve: () => "Hello GraphQL!",
    },
    countries: {
      type: new GraphQLList(CountryType),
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