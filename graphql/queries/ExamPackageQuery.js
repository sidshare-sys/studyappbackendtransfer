const { GraphQLList, GraphQLInt,GraphQLNonNull } = require("graphql");
const { ExamPackage, ExamPackageCountry,User,Country ,Payment} = require("../models");
const ExamPackageType = require("../types/ExamPackageType");
const ExamPackageCountryType = require("../types/ExamPackageCountryType");
const { Op, Sequelize } = require("sequelize");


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

const getUserPackageByClassAndCountry = {
  type: ExamPackageType,
  args: {
    userId: { type: new GraphQLNonNull(GraphQLInt) },
  },
  async resolve(_, { userId }) {
    const user = await User.findByPk(userId);
    if (!user) throw new Error("User not found");

    const country = await Country.findOne({ where: { name: user.country } });
    if (!country) throw new Error("User's country not found in system");

    const userClass = user.class.toString();

    const examPackages = await ExamPackage.findAll({
      where: Sequelize.where(
        Sequelize.fn(
          'JSON_CONTAINS',
          Sequelize.col('applicableGrades'),
          JSON.stringify([userClass])
        ),
        1
      ),
      include: [
        {
          model: ExamPackageCountry,
          as: "countries",
          required: true,
          where: { countryId: country.id, isActive: true },
          include: [{ model: Country, as: "country" }],
        },
      ],
    });

    if (!examPackages || examPackages.length === 0)
      throw new Error("No active package found for this user");

    const firstPackage = examPackages[0];

    return {
      ...firstPackage.toJSON(),
      applicableGrades: JSON.parse(firstPackage.applicableGrades || '[]'),
      subjects: JSON.parse(firstPackage.subjects || '[]'),
      questionTypes: JSON.parse(firstPackage.questionTypes || '[]'),
      languageOptions: JSON.parse(firstPackage.languageOptions || '[]'),
      markingScheme: JSON.parse(firstPackage.markingScheme || '{}'),
      isPaid: user.isPaid,
    };
  },
};

module.exports = {
  getAllExamPackages,
  getExamPackageById,
  getExamPackageCountries,
  getUserPackageByClassAndCountry
};
