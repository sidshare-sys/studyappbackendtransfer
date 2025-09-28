const {
  GraphQLString,
  GraphQLInt,
  GraphQLList,
  GraphQLObjectType,
  GraphQLBoolean,
} = require("graphql");
const { ExamPackage, ExamPackageCountry } = require("../models");
const ExamPackageType = require("../types/ExamPackageType");
const ExamPackageCountryType = require("../types/ExamPackageCountryType");
const ExamPackageInputType = require("../types/ExamPackageInputType");
const ExamPackageCountryInputType = require("../types/ExamPackageCountryInputType");

const ExamPackageResponseType = new GraphQLObjectType({
  name: "ExamPackageResponse",
  fields: {
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    data: { type: ExamPackageType },
  },
});

const ExamPackageCountryResponseType = new GraphQLObjectType({
  name: "ExamPackageCountryResponse",
  fields: {
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    data: { type: ExamPackageCountryType },
  },
});

const ExamPackageCountryListResponseType = new GraphQLObjectType({
  name: "ExamPackageCountryListResponse",
  fields: {
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    data: { type: new GraphQLList(ExamPackageCountryType) },
  },
});

// const AddExamPackage = {
//   type: ExamPackageResponseType,
//   args: { input: { type: ExamPackageInputType } },
//   async resolve(_, { input }) {
//     try {
//       const data = {
//         ...input,
//         applicableGrades: input.applicableGrades || null,
//         subjects: input.subjects || null,
//         questionTypes: Array.isArray(input.questionTypes)
//           ? input.questionTypes
//           : [],
//         languageOptions: Array.isArray(input.languageOptions)
//           ? input.languageOptions
//           : [],
//         markingScheme: input.markingScheme || null,
//       };

//       const pkg = await ExamPackage.create(data);
//       return { success: true, message: "ExamPackage created successfully", data: pkg };
//     } catch (error) {
//       return { success: false, message: "Failed to create ExamPackage: " + error.message, data: null };
//     }
//   },
// };

const AddExamPackage = {
  type: ExamPackageResponseType,
  args: { input: { type: ExamPackageInputType } },
  async resolve(_, { input }) {
    try {
      const normalizeListField = (val) => {
        if (val === undefined || val === null) return null;
        if (Array.isArray(val)) return val; // ✅ save arrays as arrays, no stringify
        if (typeof val === "string") {
          try {
            const parsed = JSON.parse(val);
            if (Array.isArray(parsed)) return parsed;
          } catch {}
          return String(val)
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
        }
        return null;
      };
const normalizeIntArray = (val) => {
  if (val === undefined || val === null) return null;
  if (Array.isArray(val)) {
    return val.map((n) => parseInt(n, 10)).filter((n) => !isNaN(n));
  }
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) {
        return parsed.map((n) => parseInt(n, 10)).filter((n) => !isNaN(n));
      }
    } catch {
      return val
        .split(",")
        .map((s) => parseInt(s.trim(), 10))
        .filter((n) => !isNaN(n));
    }
  }
  return null;
};

      const normalizeObjField = (val) => {
        if (val === undefined || val === null) return null;
        if (typeof val === "object") return val; // keep as object
        if (typeof val === "string") {
          try {
            return JSON.parse(val); // parse JSON string into object
          } catch {
            return null;
          }
        }
        return null;
      };

      const normalizeSubjects = (val) => {
        if (Array.isArray(val)) return val.join(",");
        if (typeof val === "string") {
          // Accept CSV ("Math,English"), JSON array ('["Math","English"]'), or single subject.
          try {
            const parsed = JSON.parse(val);
            if (Array.isArray(parsed)) return parsed.join(",");
            if (typeof parsed === "string") return parsed;
          } catch {
            // If not JSON, treat as CSV string: split and join to normalize
            return val
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
              .join(",");
          }
        }
        return null;
      };

      const data = {
        ...input,
        applicableGrades: normalizeIntArray(input.applicableGrades) || null,
        subjects: normalizeSubjects(input.subjects),
        questionTypes: normalizeListField(input.questionTypes),
        languageOptions: normalizeListField(input.languageOptions),
        markingScheme: normalizeObjField(input.markingScheme),
      };

      const pkg = await ExamPackage.create(data);
      return {
        success: true,
        message: "ExamPackage created successfully",
        data: pkg,
      };
    } catch (error) {
      return {
        success: false,
        message: "Failed to create ExamPackage: " + error.message,
        data: null,
      };
    }
  },
};

// const UpdateExamPackage = {
//   type: ExamPackageResponseType,
//   args: { id: { type: GraphQLInt }, input: { type: ExamPackageInputType } },
//   async resolve(_, { id, input }) {
//     try {
//       const pkg = await ExamPackage.findByPk(id);
//       if (!pkg)
//         return { success: false, message: "ExamPackage not found", data: null };

//       const parsed = { ...input };
//       parsed.applicableGrades = input.applicableGrades || null;
//       parsed.subjects = input.subjects || null;

//       ["questionTypes", "markingScheme", "languageOptions"].forEach((field) => {
//         try {
//           parsed[field] = input[field] ? JSON.parse(input[field]) : null;
//         } catch {
//           parsed[field] = input[field];
//         }
//       });

//       await pkg.update(parsed);
//       return {
//         success: true,
//         message: "ExamPackage updated successfully",
//         data: pkg,
//       };
//     } catch (error) {
//       return {
//         success: false,
//         message: "Failed to update ExamPackage: " + error.message,
//         data: null,
//       };
//     }
//   },
// };

const UpdateExamPackage = {
  type: ExamPackageResponseType,
  args: { id: { type: GraphQLInt }, input: { type: ExamPackageInputType } },
  async resolve(_, { id, input }) {
    try {
      const pkg = await ExamPackage.findByPk(id);
      if (!pkg)
        return { success: false, message: "ExamPackage not found", data: null };

      const parsed = { ...input };
      parsed.applicableGrades = input.applicableGrades || null;

      parsed.subjects = (() => {
        if (input.subjects === undefined || input.subjects === null)
          return null;
        if (Array.isArray(input.subjects)) return input.subjects.join(",");
        if (typeof input.subjects === "string") {
          try {
            const sp = JSON.parse(input.subjects);
            if (Array.isArray(sp)) return sp.join(",");
            if (typeof sp === "string") return sp;
          } catch {}
          return String(input.subjects).replace(/^"|"$/g, "");
        }
        return null;
      })();

      ["questionTypes", "markingScheme", "languageOptions"].forEach((field) => {
        const val = input[field];
        if (val === undefined || val === null) {
          parsed[field] = null;
        } else if (Array.isArray(val)) {
          parsed[field] = val;
        } else if (typeof val === "object") {
          parsed[field] = val; // ✅ keep object as is
        } else if (typeof val === "string") {
          try {
            parsed[field] = JSON.parse(val); // ✅ parse JSON string into object/array
          } catch {
            parsed[field] = val; // fallback
          }
        } else {
          parsed[field] = null;
        }
      });

      await pkg.update(parsed);
      return {
        success: true,
        message: "ExamPackage updated successfully",
        data: pkg,
      };
    } catch (error) {
      return {
        success: false,
        message: "Failed to update ExamPackage: " + error.message,
        data: null,
      };
    }
  },
};

const DeleteExamPackage = {
  type: ExamPackageResponseType,
  args: { id: { type: GraphQLInt } },
  async resolve(_, { id }) {
    try {
      const pkg = await ExamPackage.findByPk(id);
      if (!pkg)
        return { success: false, message: "ExamPackage not found", data: null };

      await pkg.destroy();
      return {
        success: true,
        message: "ExamPackage deleted successfully",
        data: pkg,
      };
    } catch (error) {
      return {
        success: false,
        message: "Failed to delete ExamPackage: " + error.message,
        data: null,
      };
    }
  },
};

const UpsertExamPackageCountry = {
  type: ExamPackageCountryResponseType,
  args: { input: { type: ExamPackageCountryInputType } },
  async resolve(_, { input }) {
    try {
      const existing = await ExamPackageCountry.findOne({
        where: {
          examPackageId: input.examPackageId,
          countryId: input.countryId,
        },
      });

      if (existing) {
        await existing.update(input);
        return {
          success: true,
          message: "ExamPackageCountry updated successfully",
          data: existing,
        };
      }

      const created = await ExamPackageCountry.create(input);
      return {
        success: true,
        message: "ExamPackageCountry created successfully",
        data: created,
      };
    } catch (error) {
      return {
        success: false,
        message: "Failed to upsert ExamPackageCountry: " + error.message,
        data: null,
      };
    }
  },
};

const BulkUpsertExamPackageCountries = {
  type: ExamPackageCountryListResponseType,
  args: { inputs: { type: new GraphQLList(ExamPackageCountryInputType) } },
  async resolve(_, { inputs }) {
    try {
      const results = [];
      for (let data of inputs) {
        const existing = await ExamPackageCountry.findOne({
          where: {
            examPackageId: data.examPackageId,
            countryId: data.countryId,
          },
        });

        if (existing) {
          await existing.update(data);
          results.push(existing);
        } else {
          results.push(await ExamPackageCountry.create(data));
        }
      }
      return {
        success: true,
        message: "ExamPackageCountries upserted successfully",
        data: results,
      };
    } catch (error) {
      return {
        success: false,
        message: "Failed bulk upsert: " + error.message,
        data: [],
      };
    }
  },
};

const DeleteExamPackageCountry = {
  type: ExamPackageCountryResponseType,
  args: { id: { type: GraphQLInt } },
  async resolve(_, { id }) {
    try {
      const mapping = await ExamPackageCountry.findByPk(id);
      if (!mapping)
        return { success: false, message: "Mapping not found", data: null };

      await mapping.destroy();
      return {
        success: true,
        message: "ExamPackageCountry deleted successfully",
        data: mapping,
      };
    } catch (error) {
      return {
        success: false,
        message: "Failed to delete ExamPackageCountry: " + error.message,
        data: null,
      };
    }
  },
};

module.exports = {
  AddExamPackage,
  UpdateExamPackage,
  DeleteExamPackage,
  UpsertExamPackageCountry,
  BulkUpsertExamPackageCountries,
  DeleteExamPackageCountry,
};
