const QuestionType = require("../types/QuestionType");
const QuestionListResponseType = require("../types/QuestionListResponseType");
const { Question } = require("../models");

const getAllQuestions = {
  type: QuestionListResponseType,
  args: {
    examId: { type: GraphQLInt },
    limit: { type: GraphQLInt },
    offset: { type: GraphQLInt },
  },
  resolve: async (_, { examId, limit = 10, offset = 0 }) => {
    const where = examId ? { examId } : {};
    const { rows, count } = await Question.findAndCountAll({
      where,
      limit,
      offset,
    });
    return { rows, count };
  },
};

const getQuestionById = {
  type: QuestionType,
  args: { id: { type: GraphQLInt } },
  resolve: async (_, { id }) => await Question.findByPk(id),
};

module.exports = { getQuestionById,getAllQuestions};