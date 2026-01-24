const {
  GraphQLList,
  GraphQLInt,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLBoolean,
  GraphQLString,
  GraphQLFloat,
} = require("graphql");
const { ExamPackage, ExamPackageCountry, User, Country,Exam } = require("../models");
const ExamPackageType = require("../types/ExamPackageType");
const ExamPackageResponseType=require("../types/ExamPakageResponseType");
const ExamPackageCountryType = require("../types/ExamPackageCountryType");
const { Sequelize } = require("sequelize");
const { Op } = require("sequelize");

const ExamPackageListResponse = new GraphQLObjectType({
  name: "ExamPackageListResponse",
  fields: {
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    data: { type: new GraphQLList(ExamPackageType) },
    total: { type: GraphQLInt },
  },
});

const ExamPackageResponse = new GraphQLObjectType({
  name: "ExamPackageResponseSingle",
  fields: {
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    data: { type: new GraphQLList(ExamPackageResponseType) },
  },
});
const ExamPackageByIdResponse = new GraphQLObjectType({
  name: "ExamPackageResponseSingle2",
  fields: {
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    // data: { type: ExamPackageType },
    data: { type: ExamPackageType },
  },
});
const ExamPackageCountryListResponse = new GraphQLObjectType({
  name: "ExamPackageCountryListQueryResponse",
  fields: {
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    data: { type: new GraphQLList(ExamPackageCountryType) },
    total: { type: GraphQLInt },
  },
});

const getAllExamPackages = {
  type: ExamPackageListResponse,
  async resolve() {
    try {
      // Optimized query - only fetch required fields
      const packages = await ExamPackage.findAll({
        attributes: [
          'id',
          'name',
          'description',
          'applicableGrades',
          'subjects',
          'examType',
          'questionTypes',
          'totalQuestions',
          'duration',
          'markingScheme',
          'languageOptions',
          'createdAt',
          'updatedAt'
        ],
        include: [
          {
            model: ExamPackageCountry,
            as: "countries",
            attributes: ['id', 'examPackageId', 'countryId', 'price', 'currency', 'isActive', 'zoneId']
          }
        ],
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

// const getExamPackageById = {
//   type: ExamPackageByIdResponse,
//   args: { id: { type: GraphQLInt } },
//   async resolve(_, { id }) {
//     try {
//       const pkg = await ExamPackage.findByPk(id, {
//         include: [{ model: ExamPackageCountry, as: "countries" }],
//       });

//       if (!pkg) {
//         return { success: false, message: "ExamPackage not found", data: null };
//       }
// console.log("this is pakage",pkg);
//       return {
//         success: true,
//         message: "Exam package fetched successfully",
//         data: pkg,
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
const getExamPackageById = {
  type: ExamPackageByIdResponse,
  args: { id: { type: GraphQLInt } },
  async resolve(_, { id }) {
    try {
      // Optimized query - only fetch required fields
      const pkg = await ExamPackage.findByPk(id, {
        attributes: [
          'id',
          'name',
          'description',
          'applicableGrades',
          'subjects',
          'examType',
          'questionTypes',
          'totalQuestions',
          'duration',
          'markingScheme',
          'languageOptions',
          'createdAt',
          'updatedAt'
        ],
        include: [
          {
            model: ExamPackageCountry,
            as: "countries",
            attributes: ['id', 'examPackageId', 'countryId', 'price', 'currency', 'isActive', 'zoneId']
          }
        ],
      });

      if (!pkg) {
        return { success: false, message: "ExamPackage not found", data: null };
      }

      const pkgData = pkg.get({ plain: true });

      const parseJSONField = (value) => {
        if (!value) return [];
        if (Array.isArray(value)) return value;
        try {
          return JSON.parse(value);
        } catch {
          return [value]; // wrap single value
        }
      };

      const sanitizedPackage = {
        id: pkgData.id,
        name: pkgData.name,
        description: pkgData.description,
        applicableGrades: parseJSONField(pkgData.applicableGrades),
        subjects: pkgData.subjects ? String(pkgData.subjects).replace(/^"|"$/g, "") : null,
        examType: pkgData.examType,
        questionTypes: parseJSONField(pkgData.questionTypes),
        totalQuestions: pkgData.totalQuestions,
        duration: pkgData.duration,
        markingScheme: pkgData.markingScheme ? JSON.parse(pkgData.markingScheme) : {},
        languageOptions: parseJSONField(pkgData.languageOptions),
        countries: pkgData.countries || [],
        examStatus: pkgData.examStatus || null,
        createdAt: pkgData.createdAt,
        updatedAt: pkgData.updatedAt,
      };

      return {
        success: true,
        message: "Exam package fetched successfully",
        data: sanitizedPackage,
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
      // Optimized query - only fetch required fields
      const countries = await ExamPackageCountry.findAll({
        where: { examPackageId },
        attributes: ['id', 'examPackageId', 'countryId', 'price', 'currency', 'isActive', 'zoneId', 'createdAt', 'updatedAt']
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
        where: Sequelize.where(
          Sequelize.fn(
            "JSON_CONTAINS",
            Sequelize.col("applicableGrades"),
            JSON.stringify([userClass])
          ),
          1
        ),
        include: [
          {
            model: ExamPackageCountry,
            as: "countries",
            required: true,
            where: {
              countryId: country.id,
              isActive: true
            },
            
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
                  "price",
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

      // ✅ Safe array parser
      function safeParseArray(value) {
        if (!value) return [];
        if (Array.isArray(value)) return value;

        try {
          return JSON.parse(value);
        } catch {
          return typeof value === "string"
            ? value.split(",").map((v) => v.trim())
            : [value];
        }
      }

  const latestExamMap = {};
      for (const pkg of examPackages) {
        const latestExam = await Exam.findOne({
          where: { packageId: pkg.id },
          order: [["createdAt", "DESC"]],
          attributes: ["id", "title", "examCategory", "createdAt"],
        });
        console.log("this is map",latestExam);
        latestExamMap[pkg.id] = latestExam ? latestExam.id : null;
      }

      // ✅ Sanitize response
      const sanitized = examPackages.map((pkg) => ({
        ...pkg.toJSON(),
        applicableGrades: userClass,
        subjects: pkg.subjects
          ? String(pkg.subjects).replace(/^"|"$/g, "")
          : null,
        questionTypes: safeParseArray(pkg.questionTypes),
        languageOptions: safeParseArray(pkg.languageOptions),
        isPaid: user.isPaid,
        examStatus: "upcoming",
        examid: latestExamMap[pkg.id] || null, // ✅ Add latest examId
      }));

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
// 1. Get ExamPackages (without country relation) for Admin Panel - Optimized
const getExamPackagesAdmin = {
  type: ExamPackageListResponse,
  args: {
    search: { type: GraphQLString },
    limit: { type: GraphQLInt },
    offset: { type: GraphQLInt },
  },
  async resolve(_, { search, limit = 10, offset = 0 }) {
    try {
      const where = {};
      if (search) {
        where.name = { [Op.like]: `%${search}%` };
      }

      // Optimized query - only fetch required fields
      const { rows, count } = await ExamPackage.findAndCountAll({
        where,
        attributes: [
          'id',
          'name',
          'description',
          'applicableGrades',
          'subjects',
          'examType',
          'questionTypes',
          'totalQuestions',
          'duration',
          'markingScheme',
          'languageOptions',
          'createdAt',
          'updatedAt'
        ],
        order: [["createdAt", "DESC"]],
        limit,
        offset,
      });

      const sanitized = rows.map((pkg) => {
        const raw = pkg.toJSON();

        const parseMaybeArray = (v) => {
          if (!v) return [];
          if (Array.isArray(v)) return v;
          if (typeof v === "string") {
            try {
              return JSON.parse(v);
            } catch {
              return String(v)
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
            }
          }
          return [];
        };

        const parseMaybeObject = (v) => {
          if (!v) return null;
          if (typeof v === "object") return v;
          if (typeof v === "string") {
            try {
              return JSON.parse(v);
            } catch {
              try {
                return JSON.parse(String(v).replace(/^"|"$/g, ""));
              } catch {
                return null;
              }
            }
          }
          return null;
        };

        // normalize subjects: prefer array-friendly result as comma string (frontend knows how to split it)
        let subjectsVal = raw.subjects;
        if (subjectsVal) {
          if (Array.isArray(subjectsVal)) subjectsVal = subjectsVal.join(",");
          else if (typeof subjectsVal === "string") {
            try {
              const sp = JSON.parse(subjectsVal);
              if (Array.isArray(sp)) subjectsVal = sp.join(",");
              else subjectsVal = String(sp).replace(/^"|"$/g, "");
            } catch {
              subjectsVal = String(subjectsVal).replace(/^"|"$/g, "");
            }
          }
        }

        return {
          ...raw,
          applicableGrades: parseMaybeArray(raw.applicableGrades),
          questionTypes: parseMaybeArray(raw.questionTypes),
          languageOptions: parseMaybeArray(raw.languageOptions),
          markingScheme: parseMaybeObject(raw.markingScheme),
          subjects: subjectsVal,
        };
      });

      return {
        success: true,
        message: "Exam packages (admin) fetched successfully",
        data: sanitized,
        total: count,
      };
    } catch (error) {
      return { success: false, message: "Failed: " + error.message, data: [] };
    }
  },
};

// 2. Get ExamPackageCountries with pagination + search - Optimized
const getExamPackageCountriesAdmin = {
  type: ExamPackageCountryListResponse,
  args: {
    examPackageId: { type: GraphQLInt },
    search: { type: GraphQLString },
    limit: { type: GraphQLInt },
    offset: { type: GraphQLInt },
  },
  async resolve(_, { examPackageId, search, limit = 10, offset = 0 }) {
    try {
      const where = { examPackageId };
      if (search) {
        where["$country.name$"] = { [Op.like]: `%${search}%` };
      }

      // Optimized query - only fetch required fields
      const { rows, count } = await ExamPackageCountry.findAndCountAll({
        where,
        attributes: [
          'id',
          'examPackageId',
          'countryId',
          'price',
          'currency',
          'isActive',
          'zoneId',
          'createdAt',
          'updatedAt'
        ],
        include: [
          {
            model: Country,
            as: "country",
            attributes: ['id', 'name', 'code', 'currency', 'flag', 'isoCode']
          }
        ],
        order: [["createdAt", "DESC"]],
        limit,
        offset,
      });

      return {
        success: true,
        message: "Exam package countries (admin) fetched successfully",
        data: rows,
        total: count,
      };
    } catch (error) {
      return { success: false, message: "Failed: " + error.message, data: [] };
    }
  },
};

module.exports = {
  getAllExamPackages,
  getExamPackageById,
  getExamPackageCountries,
  getUserPackageByClassAndCountry,
  getExamPackagesAdmin,
  getExamPackageCountriesAdmin,
};
