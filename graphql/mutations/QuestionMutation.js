const { GraphQLString, GraphQLInt } = require("graphql");
const QuestionType = require("../types/QuestionType");
const QuestionResponseType = require("../types/QuestionResponseType");
const { Question } = require("../models");

const createQuestion = {
  type: QuestionResponseType,
  args: {
    examId: { type: GraphQLInt },
    questionNumber: { type: GraphQLInt },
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

      // Check for duplicate question number in the same exam
      if (args.questionNumber && args.examId) {
        const existingQuestion = await Question.findOne({
          where: {
            examId: args.examId,
            questionNumber: args.questionNumber
          }
        });

        if (existingQuestion) {
          // Find the next available question number
          const maxQuestion = await Question.max('questionNumber', {
            where: { examId: args.examId }
          });
          const nextNumber = (maxQuestion || 0) + 1;
          
          throw new Error(`Question number ${args.questionNumber} already exists in this exam. Suggested next number: ${nextNumber}`);
        }
      }

      // If no questionNumber provided, auto-assign the next available number
      if (!args.questionNumber && args.examId) {
        const maxQuestion = await Question.max('questionNumber', {
          where: { examId: args.examId }
        });
        args.questionNumber = (maxQuestion || 0) + 1;
      }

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
    questionNumber: { type: GraphQLInt },
    questionType: { type: GraphQLString },
    options: { type: GraphQLString },
    correctAnswer: { type: GraphQLString },
    marks: { type: GraphQLInt },
  },
  resolve: async (_, { id, ...updates }) => {
    try {
      if (updates.options) updates.options = JSON.parse(updates.options);
      if (updates.correctAnswer) updates.correctAnswer = JSON.parse(updates.correctAnswer);

      // Check for duplicate question number in the same exam (excluding current question)
      if (updates.questionNumber) {
        const currentQuestion = await Question.findByPk(id);
        if (!currentQuestion) {
          throw new Error("Question not found");
        }

        const existingQuestion = await Question.findOne({
          where: {
            examId: currentQuestion.examId,
            questionNumber: updates.questionNumber,
            id: { [require('sequelize').Op.ne]: id } // Exclude current question
          }
        });

        if (existingQuestion) {
          // Find the next available question number
          const maxQuestion = await Question.max('questionNumber', {
            where: { examId: currentQuestion.examId }
          });
          const nextNumber = (maxQuestion || 0) + 1;
          
          throw new Error(`Question number ${updates.questionNumber} already exists in this exam. Suggested next number: ${nextNumber}`);
        }
      }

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
