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
const { getAllCountries } = require("./queries/getAllCountries");
const {
  getAllExamPackages,
  getExamPackageById,
  getExamPackageCountries,
  getUserPackageByClassAndCountry,
  getExamPackagesAdmin,
  getExamPackageCountriesAdmin,
} = require("./queries/ExamPackageQuery");
const {
  AddExamPackage,
  UpdateExamPackage,
  DeleteExamPackage,
  UpsertExamPackageCountry,
  BulkUpsertExamPackageCountries,
  DeleteExamPackageCountry,
} = require("./mutations/ExamPackageMutation");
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
    bulkUpdateCountries: BulkUpdateCountries,
    CreateOrder,
    VerifyPayment,
    ForgotPassword,
    ResetPassword,
    AddExamPackage,
    UpdateExamPackage,
    DeleteExamPackage,
    UpsertExamPackageCountry,
    BulkUpsertExamPackageCountries,
    DeleteExamPackageCountry,
  },
});

const RootQuery = new GraphQLObjectType({
  name: "Query",
  fields: {
    getAllUsers,
    countries: getAllCountries,
    getAllExamPackages,
    getExamPackageById,
    getExamPackageCountries,
    getUserPackageByClassAndCountry,
    getExamPackagesAdmin,
    getExamPackageCountriesAdmin,
  },
});

module.exports = new GraphQLSchema({
  query: RootQuery,
  mutation: Mutation,
});
