const {
  GraphQLList,
  GraphQLInt,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLBoolean,
  GraphQLString,
} = require("graphql");
const { ExamPackage, ExamPackageCountry, User, Country } = require("../models");
const ExamPackageType = require("../types/ExamPackageType");
const ExamPackageCountryType = require("../types/ExamPackageCountryType");
const { Sequelize } = require("sequelize");

const ExamPackageListResponse = new GraphQLObjectType({
  name: "ExamPackageListResponse",
  fields: {
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    data: { type: new GraphQLList(ExamPackageType) },
  },
});

const ExamPackageResponse = new GraphQLObjectType({
  name: "ExamPackageResponseSingle",
  fields: {
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    // data: { type: ExamPackageType },
    data: { type: new GraphQLList(ExamPackageType) },
  },
});

const ExamPackageCountryListResponse = new GraphQLObjectType({
  name: "ExamPackageCountryListQueryResponse",
  fields: {
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    data: { type: new GraphQLList(ExamPackageCountryType) },
  },
});

const getAllExamPackages = {
  type: ExamPackageListResponse,
  async resolve() {
    try {
      const packages = await ExamPackage.findAll({
        include: [{ model: ExamPackageCountry, as: "countries" }],
      });

      const sanitized = packages.map((pkg) => ({
        ...pkg.toJSON(),
        questionTypes: pkg.questionTypes ? JSON.parse(pkg.questionTypes) : [],
        languageOptions: pkg.languageOptions
          ? JSON.parse(pkg.languageOptions)
          : [],
      }));

      return {
        success: true,
        message: "Exam packages fetched successfully",
        data: sanitized,
      };
    } catch (error) {
      return { success: false, message: "Failed: " + error.message, data: [] };
    }
  },
};

const getExamPackageById = {
  type: ExamPackageResponse,
  args: { id: { type: GraphQLInt } },
  async resolve(_, { id }) {
    try {
      const pkg = await ExamPackage.findByPk(id, {
        include: [{ model: ExamPackageCountry, as: "countries" }],
      });

      if (!pkg) {
        return { success: false, message: "ExamPackage not found", data: null };
      }

      return {
        success: true,
        message: "Exam package fetched successfully",
        data: pkg,
      };
    } catch (error) {
      return {
        success: false,
        message: "Failed: " + error.message,
        data: null,
      };
    }
  },
};

const getExamPackageCountries = {
  type: ExamPackageCountryListResponse,
  args: { examPackageId: { type: GraphQLInt } },
  async resolve(_, { examPackageId }) {
    try {
      const countries = await ExamPackageCountry.findAll({
        where: { examPackageId },
      });

      return {
        success: true,
        message: "Exam package countries fetched successfully",
        data: countries,
      };
    } catch (error) {
      return { success: false, message: "Failed: " + error.message, data: [] };
    }
  },
};

// const getUserPackageByClassAndCountry = {
//   type: ExamPackageResponse,
//   args: {
//     userId: { type: new GraphQLNonNull(GraphQLInt) },
//   },
//   async resolve(_, { userId }) {
//     try {
//       const user = await User.findByPk(userId);
//       if (!user)
//         return { success: false, message: "User not found", data: null };

//       const country = await Country.findOne({ where: { name: user.country } });
//       if (!country)
//         return {
//           success: false,
//           message: "User's country not found",
//           data: null,
//         };

//       const userClass = user.class;
//       console.log("this is userid", userClass);
//       // const examPackages = await ExamPackage.findAll({
//       //   where: Sequelize.where(
//       //     Sequelize.fn(
//       //       "JSON_CONTAINS",
//       //       Sequelize.col("applicableGrades"),
//       //       JSON.stringify([userClass])
//       //     ),
//       //     1
//       //   ),
//       //   include: [
//       //     {
//       //       model: ExamPackageCountry,
//       //       as: "countries",
//       //       required: true,
//       //       where: { countryId: country.id, isActive: true },
//       //       include: [{ model: Country, as: "country" }],
//       //     },
//       //   ],
//       // });
//       const examPackages = await ExamPackage.findAll({
//         where: {
//           applicableGrades: userClass, // direct number comparison
//         },
//         include: [
//           {
//             model: ExamPackageCountry,
//             as: "countries",
//             required: true,
//             where: { countryId: country.id, isActive: true },
//             include: [{ model: Country, as: "country" }], // ✅ Include details
//           },
//         ],
//       });

//       if (!examPackages || examPackages.length === 0) {
//         return {
//           success: false,
//           message: "No active package found",
//           data: null,
//         };
//       }

//       const firstPackage = examPackages[0];

//       return {
//         success: true,
//         message: "Exam package found successfully",
//         data: {
//           ...firstPackage.toJSON(),
//           applicableGrades: JSON.parse(firstPackage.applicableGrades || "[]"),
//           subjects: JSON.parse(firstPackage.subjects || "[]"),
//           questionTypes: JSON.parse(firstPackage.questionTypes || "[]"),
//           languageOptions: JSON.parse(firstPackage.languageOptions || "[]"),
//           markingScheme: JSON.parse(firstPackage.markingScheme || "{}"),
//           isPaid: user.isPaid,
//         },
//       };
//     } catch (error) {
//       return {
//         success: false,
//         message: "Failed: " + error.message,
//         data: null,
//       };
//     }
//   },
// };

const getUserPackageByClassAndCountry = {
  type: ExamPackageResponse,
  args: {
    userId: { type: new GraphQLNonNull(GraphQLInt) },
  },
  async resolve(_, { userId }) {
    try {
      const user = await User.findByPk(userId);
      if (!user)
        return { success: false, message: "User not found", data: null };

      const country = await Country.findOne({ where: { name: user.country } });
      if (!country)
        return {
          success: false,
          message: "User's country not found",
          data: null,
        };

      const userClass = user.class;
      console.log("this is userid", userClass);

      const examPackages = await ExamPackage.findAll({
        where: {
          applicableGrades: userClass, // direct number comparison
        },
        include: [
          {
            model: ExamPackageCountry,
            as: "countries",
            required: true,
            where: { countryId: country.id, isActive: true },
            include: [
              {
                model: Country,
                as: "country",
                attributes: [
                  "id",
                  "name",
                  "code",
                  "currency",
                  "flag",
                  "isoCode",
                ],
              },
            ],
          },
        ],
      });

      if (!examPackages || examPackages.length === 0) {
        return {
          success: false,
          message: "No active package found",
          data: null,
        };
      }

      // ✅ Helper for parsing array-like fields
      function safeParseArray(value) {
        if (!value) return [];
        if (Array.isArray(value)) return value;

        try {
          return JSON.parse(value);
        } catch {
          // fallback if it's a comma-separated string
          return typeof value === "string"
            ? value.split(",").map((v) => v.trim())
            : [];
        }
      }

      // ✅ Sanitize packages
      // ✅ Sanitize packages
      const sanitized = examPackages.map((pkg) => {
        const pkgJson = pkg.toJSON();

        return {
          ...pkgJson,
          subjects: pkg.subjects
            ? String(pkg.subjects).replace(/^"|"$/g, "")
            : null,
          questionTypes: safeParseArray(pkg.questionTypes),
          languageOptions: safeParseArray(pkg.languageOptions),
          isPaid: user.isPaid,
          examStatus: "upcoming",

          // 👇 Flatten countries
          countries: (pkgJson.countries || []).map((c) => ({
            id: c.country?.id,
            name: c.country?.name,
            code: c.country?.code,
            isoCode: c.country?.isoCode,
            flag: c.country?.flag,
            currency: c.country?.currency,
            price: c.price, // from ExamPackageCountry
            startDateTime: c.startDateTime,
            endDateTime: c.endDateTime,
            validity: c.validity,
            isActive: c.isActive,
          })),
        };
      });

      return {
        success: true,
        message: "Exam package(s) found successfully",
        data: sanitized,
      };
    } catch (error) {
      return {
        success: false,
        message: "Failed: " + error.message,
        data: null,
      };
    }
  },
};

module.exports = {
  getAllExamPackages,
  getExamPackageById,
  getExamPackageCountries,
  getUserPackageByClassAndCountry,
};
