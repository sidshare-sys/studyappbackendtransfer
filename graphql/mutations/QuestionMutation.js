const { GraphQLString, GraphQLInt } = require("graphql");
const QuestionType = require("../types/QuestionType");
const QuestionResponseType = require("../types/QuestionResponseType");
const { Question, Exam } = require("../models");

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
      // Enforce minimum marks per question
      if (args.marks !== undefined && Number(args.marks) < 1) {
        throw new Error("Each question must have at least 1 mark.");
      }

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

      // Validation for total marks and total questions limits
      if (args.examId) {
        const exam = await Exam.findByPk(args.examId);
        if (!exam) {
          throw new Error("Exam not found");
        }

        // Get current total marks and questions count for this exam
        const currentQuestions = await Question.findAll({
          where: { examId: args.examId }
        });

        const currentTotalMarks = currentQuestions.reduce((sum, q) => {
          const marks = q.marks;
          if (marks === null || marks === undefined || isNaN(marks)) {
            return sum;
          }
          return sum + Number(marks);
        }, 0);
        const currentQuestionsCount = currentQuestions.length;

        // Check total marks limit
        const newMarks = parseFloat(args.marks) || 0;
        if (exam.totalMarks > 0 && (currentTotalMarks + newMarks) > exam.totalMarks) {
          throw new Error(`Cannot add question: Total marks would exceed limit. Current: ${currentTotalMarks}, Adding: ${newMarks}, Limit: ${exam.totalMarks}. Available marks: ${exam.totalMarks - currentTotalMarks}`);
        }

        // Check total questions limit
        if (exam.totalQuestions > 0 && (currentQuestionsCount + 1) > exam.totalQuestions) {
          throw new Error(`Cannot add question: Total questions would exceed limit. Current: ${currentQuestionsCount}, Limit: ${exam.totalQuestions}. Available slots: ${exam.totalQuestions - currentQuestionsCount}`);
        }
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

      // Enforce minimum marks per question on update
      if (updates.marks !== undefined && Number(updates.marks) < 1) {
        throw new Error("Each question must have at least 1 mark.");
      }

      // Get current question first
      const currentQuestion = await Question.findByPk(id);
      if (!currentQuestion) {
        throw new Error("Question not found");
      }

      // Check for duplicate question number in the same exam (excluding current question)
      if (updates.questionNumber) {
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

      // Validation for total marks limit (only if marks are being updated)
      if (updates.marks !== undefined) {
        const exam = await Exam.findByPk(currentQuestion.examId);
        if (!exam) {
          throw new Error("Exam not found");
        }

        // Get current total marks for this exam (excluding the current question)
        const otherQuestions = await Question.findAll({
          where: { 
            examId: currentQuestion.examId,
            id: { [require('sequelize').Op.ne]: id } // Exclude current question
          }
        });

        const otherQuestionsMarks = otherQuestions.reduce((sum, q) => {
          const marks = q.marks;
          if (marks === null || marks === undefined || isNaN(marks)) {
            return sum;
          }
          return sum + Number(marks);
        }, 0);
        const newMarks = parseFloat(updates.marks) || 0;

        // Check total marks limit
        if (exam.totalMarks > 0 && (otherQuestionsMarks + newMarks) > exam.totalMarks) {
          const currentQuestionMarks = parseFloat(currentQuestion.marks) || 0;
          throw new Error(`Cannot update question: Total marks would exceed limit. Other questions: ${otherQuestionsMarks}, New marks: ${newMarks}, Limit: ${exam.totalMarks}. Available marks: ${exam.totalMarks - otherQuestionsMarks} (current question has ${currentQuestionMarks} marks)`);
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
