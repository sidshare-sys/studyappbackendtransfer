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

      const examPackages = await ExamPackage.findAll({
        where: { applicableGrades: userClass },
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

      // ✅ Helper to parse stringified arrays
      function safeParseArray(value) {
        if (!value) return [];
        if (Array.isArray(value)) return value;

        try {
          return JSON.parse(value);
        } catch {
          return typeof value === "string"
            ? value.split(",").map((v) => v.trim())
            : [];
        }
      }

      // ✅ Helper to sanitize & flatten a package
      function sanitizePackage(pkg, user) {
        const pkgJson = pkg.toJSON();

        return {
          ...pkgJson,
          subjects: pkgJson.subjects
            ? String(pkgJson.subjects).replace(/^"|"$/g, "")
            : null,
          questionTypes: safeParseArray(pkgJson.questionTypes),
          languageOptions: safeParseArray(pkgJson.languageOptions),
          isPaid: user.isPaid,
          examStatus: "upcoming",

          // ✅ Flatten countries with currency & flag directly
          countries: (pkgJson.countries || []).map((c) => {
            const country = c.country || {};
            return {
              id: country.id || null,
              name: country.name || null,
              code: country.code || null,
              isoCode: country.isoCode || null,
              flag: country.flag || null,
              currency: country.currency || null, // JSON { code, name, symbol }
              price: c.price,
              startDateTime: c.startDateTime,
              endDateTime: c.endDateTime,
              validity: c.validity,
              isActive: c.isActive,
            };
          }),
        };
      }

      // ✅ Apply sanitizer to all examPackages
      const sanitized = examPackages.map((pkg) => sanitizePackage(pkg, user));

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
