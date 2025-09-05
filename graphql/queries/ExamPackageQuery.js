const { GraphQLList, GraphQLInt } = require("graphql");
const { ExamPackage, ExamPackageCountry } = require("../models");
const ExamPackageType = require("../types/ExamPackageType");
const ExamPackageCountryType = require("../types/ExamPackageCountryType");

const getAllExamPackages = {
  type: new GraphQLList(ExamPackageType),
  resolve: async () => {
    return await ExamPackage.findAll({
      include: [{ model: ExamPackageCountry, as: "countries" }],
    });
  },
};

const getExamPackageById = {
  type: ExamPackageType,
  args: { id: { type: GraphQLInt } },
  resolve: async (_, { id }) => {
    return await ExamPackage.findByPk(id, {
      include: [{ model: ExamPackageCountry, as: "countries" }],
    });
  },
};

const getExamPackageCountries = {
  type: new GraphQLList(ExamPackageCountryType),
  args: { examPackageId: { type: GraphQLInt } },
  resolve: async (_, { examPackageId }) => {
    return await ExamPackageCountry.findAll({ where: { examPackageId } });
  },
};

module.exports = {
  getAllExamPackages,
  getExamPackageById,
  getExamPackageCountries,
};
