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
//             include: [
//               {
//                 model: Country,
//                 as: "country",
//                 attributes: [
//                   "id",
//                   "name",
//                   "code",
//                   "currency",
//                   "flag",
//                   "isoCode",
//                 ],
//               },
//             ],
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

//       // ✅ Helper for parsing array-like fields
//       function safeParseArray(value) {
//         if (!value) return [];
//         if (Array.isArray(value)) return value;

//         try {
//           return JSON.parse(value);
//         } catch {
//           // fallback if it's a comma-separated string
//           return typeof value === "string"
//             ? value.split(",").map((v) => v.trim())
//             : [];
//         }
//       }

//       // ✅ Sanitize packages
//       const sanitized = examPackages.map((pkg) => ({
//         ...pkg.toJSON(),
//         subjects: pkg.subjects
//           ? String(pkg.subjects).replace(/^"|"$/g, "")
//           : null,
//         questionTypes: safeParseArray(pkg.questionTypes),
//         languageOptions: safeParseArray(pkg.languageOptions),
//         isPaid: user.isPaid,
//         examStatus: "upcoming",
//       }));

//       return {
//         success: true,
//         message: "Exam package(s) found successfully",
//         data: sanitized,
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

      // fetch packages (keep include for Countries)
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

      // helpers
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

      // We'll build sanitized array with possible DB fallback for countries
      const sanitized = [];

      for (const pkg of examPackages) {
        // use plain object form to avoid sequelize prototypes
        const pkgJson = pkg.get
          ? pkg.get({ plain: true })
          : pkg.toJSON
          ? pkg.toJSON()
          : pkg;

        // debug - uncomment if you need to inspect raw structure
        // console.log("RAW pkg.countries:", JSON.stringify(pkgJson.countries, null, 2));

        const countryEntries = Array.isArray(pkgJson.countries)
          ? pkgJson.countries
          : [];

        // Detect whether included country object exists. If not, we'll fetch them by id.
        const needFetchCountries =
          countryEntries.length > 0 &&
          countryEntries.every(
            (c) => !c.country && !c.Country && !!c.countryId
          );

        let countryMap = {}; // id -> plain country object
        if (needFetchCountries) {
          const ids = countryEntries.map((c) => c.countryId).filter(Boolean);
          if (ids.length) {
            const countriesFromDb = await Country.findAll({
              where: { id: ids },
            });
            countriesFromDb.forEach((ct) => {
              const p = ct.get ? ct.get({ plain: true }) : ct;
              countryMap[p.id] = p;
            });
          }
        }

        // Flatten each country entry merging Country fields and ExamPackageCountry fields
        const flattenedCountries = countryEntries.map((c) => {
          // country might be nested under different keys depending on sequelize setup
          const countryObj =
            c.country || c.Country || countryMap[c.countryId] || null;

          return {
            // country-level fields (prefer included country object)
            id: countryObj?.id ?? c.countryId ?? null,
            name: countryObj?.name ?? null,
            code: countryObj?.code ?? null,
            isoCode: countryObj?.isoCode ?? null,
            flag: countryObj?.flag ?? null,
            currency: countryObj?.currency ?? null,

            // exam-package-country level fields
            price: c.price ?? null,
            startDateTime: c.startDateTime ?? null,
            endDateTime: c.endDateTime ?? null,
            validity: c.validity ?? null,
            isActive:
              typeof c.isActive === "boolean" ? c.isActive : !!c.isActive,
          };
        });

        // Build sanitized package
        const sanitizedPkg = {
          ...pkgJson,
          subjects: pkgJson.subjects
            ? String(pkgJson.subjects).replace(/^"|"$/g, "")
            : null,
          questionTypes: safeParseArray(pkgJson.questionTypes),
          languageOptions: safeParseArray(pkgJson.languageOptions),
          isPaid: user.isPaid,
          examStatus: "upcoming",
          // replace countries with flattened one
          countries: flattenedCountries,
        };

        // Optionally remove Sequelize leftover fields you don't want to expose
        delete sanitizedPkg.createdAt;
        delete sanitizedPkg.updatedAt;
        // If the nested original countries still exist (precaution), delete it:
        // delete sanitizedPkg.countriesOriginal;

        sanitized.push(sanitizedPkg);
      }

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
