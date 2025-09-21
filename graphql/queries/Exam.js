const { GraphQLString, GraphQLInt } = require("graphql");
const { Op } = require("sequelize");
const ExamType = require("../types/ExamType");
const ExamListResponseType = require("../types/ExamListResponseType");
const { Exam, Question } = require("../models");

const getAllExams = {
  type: ExamListResponseType,
  args: {
    search: { type: GraphQLString },
    limit: { type: GraphQLInt },
    offset: { type: GraphQLInt },
  },
  resolve: async (_, { search, limit = 10, offset = 0 }) => {
    const where = {};
    if (search) {
      where.title = { [Op.like]: `%${search}%` };
    }
    const { rows, count } = await Exam.findAndCountAll({
      where,
      include: [{ model: Question, as: "questions" }],
      order: [["createdAt", "DESC"]],
      limit,
      offset,
    });
    return { rows, count };
  },
};

const getExamById = {
  type: ExamType,
  args: {
    id: { type: GraphQLInt },
  },
  resolve: async (_, { id }) => {
    const exam = await Exam.findByPk(id, {
      include: [{ model: Question, as: "questions" }],
    });

    if (!exam) return null;

    const questionsWithOptions = exam.questions.map((q) => ({
      ...q.dataValues,
      options: q.options ? JSON.parse(q.options) : [],
    }));

    return {
      ...exam.dataValues,
      questions: questionsWithOptions,
    };
  },
};


module.exports = { getAllExams, getExamById};