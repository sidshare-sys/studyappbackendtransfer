const { GraphQLString, GraphQLInt, GraphQLBoolean } = require("graphql");
const ExamType = require("../types/ExamType");
const { Exam } = require("../models");

const createExam = {
  type: ExamType,
  args: {
    packageId: { type: GraphQLInt },
    title: { type: GraphQLString },
    examType: { type: GraphQLString },
    duration: { type: GraphQLInt },
    totalMarks: { type: GraphQLInt },
    published: { type: GraphQLBoolean },
  },
  resolve: async (_, args) => {
    try {
      return await Exam.create(args);
    } catch (error) {
      throw new Error(error.message);
    }
  },
};

const updateExam = {
  type: ExamType,
  args: {
    id: { type: GraphQLInt },
     packageId: { type: GraphQLInt },
    title: { type: GraphQLString },
    examType: { type: GraphQLString },
    duration: { type: GraphQLInt },
    totalMarks: { type: GraphQLInt },
   published: { type: GraphQLBoolean },
  },
  resolve: async (_, { id, ...updates }) => {
    await Exam.update(updates, { where: { id } });
    return await Exam.findByPk(id);
  },
};

const deleteExam = {
  type: GraphQLString,
  args: { id: { type: GraphQLInt } },
  resolve: async (_, { id }) => {
    await Exam.destroy({ where: { id } });
    return "Exam deleted successfully";
  },
};
module.exports = { createExam,updateExam, deleteExam};
