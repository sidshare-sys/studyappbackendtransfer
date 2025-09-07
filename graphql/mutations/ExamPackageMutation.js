const {
  GraphQLString,
  GraphQLInt,
  GraphQLFloat,
  GraphQLBoolean,
  GraphQLList,
} = require("graphql");
const { ExamPackage, ExamPackageCountry } = require("../models");
const ExamPackageType = require("../types/ExamPackageType");
const ExamPackageCountryType = require("../types/ExamPackageCountryType");
const ExamPackageInputType = require("../types/ExamPackageInputType");
const ExamPackageCountryInputType = require("../types/ExamPackageCountryInputType");


const AddExamPackage = {
  type: ExamPackageType,
  args: { input: { type: ExamPackageInputType } },
  async resolve(_, { input }) {
    const data = {
      ...input,
      // ensure all array fields are arrays (or null)
      applicableGrades: Array.isArray(input.applicableGrades) ? input.applicableGrades : [],
      subjects: Array.isArray(input.subjects) ? input.subjects : [],
      questionTypes: Array.isArray(input.questionTypes) ? input.questionTypes : [],
      languageOptions: Array.isArray(input.languageOptions) ? input.languageOptions : [],
      markingScheme: input.markingScheme || null,
    };

    return await ExamPackage.create(data);
  },
};


const UpdateExamPackage = {
  type: ExamPackageType,
  args: { id: { type: GraphQLInt }, input: { type: ExamPackageInputType } },
  async resolve(_, { id, input }) {
    const pkg = await ExamPackage.findByPk(id);
    if (!pkg) throw new Error("ExamPackage not found");
    const parsed = { ...input };
    [
      "applicableGrades",
      "subjects",
      "questionTypes",
      "markingScheme",
      "languageOptions",
    ].forEach((field) => {
      try {
        parsed[field] = input[field] ? JSON.parse(input[field]) : null;
      } catch {
        parsed[field] = input[field];
      }
    });
    await pkg.update(parsed);
    return pkg;
  },
};

const DeleteExamPackage = {
  type: GraphQLString,
  args: { id: { type: GraphQLInt } },
  async resolve(_, { id }) {
    const pkg = await ExamPackage.findByPk(id);
    if (!pkg) throw new Error("ExamPackage not found");
    await pkg.destroy();
    return "ExamPackage deleted successfully";
  },
};

const UpsertExamPackageCountry = {
  type: ExamPackageCountryType,
  args: { input: { type: ExamPackageCountryInputType } },
  async resolve(_, { input }) {
    const existing = await ExamPackageCountry.findOne({
      where: { examPackageId: input.examPackageId, countryId: input.countryId },
    });
    if (existing) {
      await existing.update(input);
      return existing;
    }
    return await ExamPackageCountry.create(input);
  },
};

const BulkUpsertExamPackageCountries = {
  type: new GraphQLList(ExamPackageCountryType),
  args: { inputs: { type: new GraphQLList(ExamPackageCountryInputType) } },
  async resolve(_, { inputs }) {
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
    return results;
  },
};

const DeleteExamPackageCountry = {
  type: GraphQLString,
  args: { id: { type: GraphQLInt } },
  async resolve(_, { id }) {
    const mapping = await ExamPackageCountry.findByPk(id);
    if (!mapping) throw new Error("Mapping not found");
    await mapping.destroy();
    return "ExamPackageCountry deleted successfully";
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
