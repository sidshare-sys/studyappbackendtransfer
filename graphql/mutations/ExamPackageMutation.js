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


const AddExamPackage = {
  type: ExamPackageResponseType,
  args: { input: { type: ExamPackageInputType } },
  async resolve(_, { input }) {
    try {
      const data = {
        ...input,
        applicableGrades: input.applicableGrades || null,
        subjects: input.subjects || null,
        questionTypes: Array.isArray(input.questionTypes)
          ? input.questionTypes
          : [],
        languageOptions: Array.isArray(input.languageOptions)
          ? input.languageOptions
          : [],
        markingScheme: input.markingScheme || null,
      };

      const pkg = await ExamPackage.create(data);
      return { success: true, message: "ExamPackage created successfully", data: pkg };
    } catch (error) {
      return { success: false, message: "Failed to create ExamPackage: " + error.message, data: null };
    }
  },
};

const UpdateExamPackage = {
  type: ExamPackageResponseType,
  args: { id: { type: GraphQLInt }, input: { type: ExamPackageInputType } },
  async resolve(_, { id, input }) {
    try {
      const pkg = await ExamPackage.findByPk(id);
      if (!pkg) return { success: false, message: "ExamPackage not found", data: null };

      const parsed = { ...input };
      parsed.applicableGrades = input.applicableGrades || null;
      parsed.subjects = input.subjects || null;

      ["questionTypes", "markingScheme", "languageOptions"].forEach((field) => {
        try {
          parsed[field] = input[field] ? JSON.parse(input[field]) : null;
        } catch {
          parsed[field] = input[field];
        }
      });

      await pkg.update(parsed);
      return { success: true, message: "ExamPackage updated successfully", data: pkg };
    } catch (error) {
      return { success: false, message: "Failed to update ExamPackage: " + error.message, data: null };
    }
  },
};

const DeleteExamPackage = {
  type: ExamPackageResponseType,
  args: { id: { type: GraphQLInt } },
  async resolve(_, { id }) {
    try {
      const pkg = await ExamPackage.findByPk(id);
      if (!pkg) return { success: false, message: "ExamPackage not found", data: null };

      await pkg.destroy();
      return { success: true, message: "ExamPackage deleted successfully", data: pkg };
    } catch (error) {
      return { success: false, message: "Failed to delete ExamPackage: " + error.message, data: null };
    }
  },
};

const UpsertExamPackageCountry = {
  type: ExamPackageCountryResponseType,
  args: { input: { type: ExamPackageCountryInputType } },
  async resolve(_, { input }) {
    try {
      const existing = await ExamPackageCountry.findOne({
        where: { examPackageId: input.examPackageId, countryId: input.countryId },
      });

      if (existing) {
        await existing.update(input);
        return { success: true, message: "ExamPackageCountry updated successfully", data: existing };
      }

      const created = await ExamPackageCountry.create(input);
      return { success: true, message: "ExamPackageCountry created successfully", data: created };
    } catch (error) {
      return { success: false, message: "Failed to upsert ExamPackageCountry: " + error.message, data: null };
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
          where: { examPackageId: data.examPackageId, countryId: data.countryId },
        });

        if (existing) {
          await existing.update(data);
          results.push(existing);
        } else {
          results.push(await ExamPackageCountry.create(data));
        }
      }
      return { success: true, message: "ExamPackageCountries upserted successfully", data: results };
    } catch (error) {
      return { success: false, message: "Failed bulk upsert: " + error.message, data: [] };
    }
  },
};

const DeleteExamPackageCountry = {
  type: ExamPackageCountryResponseType,
  args: { id: { type: GraphQLInt } },
  async resolve(_, { id }) {
    try {
      const mapping = await ExamPackageCountry.findByPk(id);
      if (!mapping) return { success: false, message: "Mapping not found", data: null };

      await mapping.destroy();
      return { success: true, message: "ExamPackageCountry deleted successfully", data: mapping };
    } catch (error) {
      return { success: false, message: "Failed to delete ExamPackageCountry: " + error.message, data: null };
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
