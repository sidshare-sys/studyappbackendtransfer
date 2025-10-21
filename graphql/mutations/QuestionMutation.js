const { GraphQLString, GraphQLInt } = require("graphql");
const QuestionType = require("../types/QuestionType");
const QuestionResponseType = require("../types/QuestionResponseType");
const { Question } = require("../models");

const createQuestion = {
  type: QuestionResponseType,
  args: {
    examId: { type: GraphQLInt },
    questionIndex: { type: GraphQLInt },
    questionText: { type: GraphQLString },
    questionType: { type: GraphQLString },
    options: { type: GraphQLString }, 
    correctAnswer: { type: GraphQLString },
    marks: { type: GraphQLInt },
  },
  resolve: async (_, args) => {
    try {
      if (args.options) args.options = JSON.parse(args.options);
      if (args.correctAnswer) args.correctAnswer = JSON.parse(args.correctAnswer);

      const question = await Question.create(args);

      return {
        success: "true",
        message: "Question created successfully",
        question,
      };
    } catch (error) {
      throw new Error(error.message);
    }
  },
};

const updateQuestion = {
  type: QuestionResponseType,
  args: {
    id: { type: GraphQLInt },
    questionText: { type: GraphQLString },
    questionIndex: { type: GraphQLInt },
    questionType: { type: GraphQLString },
    options: { type: GraphQLString },
    correctAnswer: { type: GraphQLString },
    marks: { type: GraphQLInt },
  },
  resolve: async (_, { id, ...updates }) => {
    try {
      if (updates.options) updates.options = JSON.parse(updates.options);
      if (updates.correctAnswer) updates.correctAnswer = JSON.parse(updates.correctAnswer);

      await Question.update(updates, { where: { id } });
      const question = await Question.findByPk(id);

      return {
        success: "true",
        message: "Question updated successfully",
        question,
      };
    } catch (error) {
      throw new Error(error.message);
    }
  },
};

const deleteQuestion = {
  type: QuestionResponseType,
  args: { id: { type: GraphQLInt } },
  resolve: async (_, { id }) => {
    await Question.destroy({ where: { id } });
    return {
      success: "true",
      message: "Question deleted successfully",
      question: null,
    };
  },
};

module.exports = { createQuestion, updateQuestion, deleteQuestion };
