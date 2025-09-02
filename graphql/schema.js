const {
  GraphQLSchema,
  GraphQLObjectType,
  GraphQLList,
  GraphQLString,
} = require("graphql");
const {
  Register,
  Login,
  VerifyOtp,
  ForgotPassword,
  ResetPassword,
} = require("./mutations/AuthMutation");
const { getAllUsers } = require("./queries/GetAllUsers");
const { CreateOrder, VerifyPayment } = require("./mutations/OrderMutation");
const { AdminLogin } = require("./mutations/AdminMutation");
const {
  AddCountry,
  DeleteCountry,
  UpdateCountry,
  BulkUpdateCountries,
} = require("./mutations/CountryMutation");
const CountryType = require("./types/CountryType");
const Country = require("./models/Country");
const { verify } = require("jsonwebtoken");
const { getAllCountries } = require("./queries/getAllCountries");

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
    bulkUpdateCountries: BulkUpdateCountries,
    CreateOrder,
    VerifyPayment,
    ForgotPassword,
    ResetPassword,
  },
});

const RootQuery = new GraphQLObjectType({
  name: "Query",
  fields: {
    getAllUsers,
    countries: getAllCountries,
  },
});

module.exports = new GraphQLSchema({
  query: RootQuery,
  mutation: Mutation,
});
