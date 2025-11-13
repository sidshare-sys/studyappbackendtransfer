const { GraphQLInt } = require('graphql');
const {
  AdminOfflineExamSubmissionInputType,
  AdminOfflineExamSubmissionResponseType,
} = require('../types/OfflineExamTypes');
const { User, Exam, Question, StudentExam, StudentAnswer } = require('../models');
const { Op } = require('sequelize');

// Helper function to check answers
function checkAnswer(studentAnswer, correctAnswer, questionType) {
  if (!studentAnswer || !correctAnswer) return false;

  const normalize = (str) => String(str).trim().toUpperCase();
  const studentAns = normalize(studentAnswer);
  const correctAns = normalize(correctAnswer);

  if (questionType === 'MCQ') {
    return studentAns === correctAns;
  }

  if (questionType === 'TRUE_FALSE') {
    return studentAns === correctAns;
  }

  // For other types, exact match
  return studentAns === correctAns;
}

const submitOfflineExamByAdminMutation = {
  type: AdminOfflineExamSubmissionResponseType,
  args: {
    input: { type: AdminOfflineExamSubmissionInputType },
  },
  async resolve(_, { input }) {
    try {
      const { studentId, examId, answers } = input;

      // Validate student exists and is offline
      const student = await User.findByPk(studentId);
      if (!student) {
        return {
          success: false,
          message: 'Student not found',
        };
      }

      if (student.isOnlineExam) {
        return {
          success: false,
          message: 'Cannot grade online exam students through this interface',
        };
      }

      // Validate exam exists
      const exam = await Exam.findByPk(examId);
      if (!exam) {
        return {
          success: false,
          message: 'Exam not found',
        };
      }

      // Get all questions for this exam
      const questions = await Question.findAll({
        where: { examId },
        attributes: ['id', 'questionNumber', 'correctAnswer', 'questionType', 'marks'],
      });

      if (questions.length === 0) {
        return {
          success: false,
          message: 'No questions found for this exam',
        };
      }

      // Create or update StudentExam record
      let studentExam = await StudentExam.findOne({
        where: { studentId, examId },
      });

      const now = new Date();

      if (!studentExam) {
        studentExam = await StudentExam.create({
          studentId,
          examId,
          status: 'COMPLETED',
          startedAt: now,
          submittedAt: now,
          score: 0,
          timeTakenSec: 0,
          adminId: null, // No admin tracking for now
        });
      } else {
        await studentExam.update({
          status: 'COMPLETED',
          submittedAt: now,
          adminId: null, // No admin tracking for now
        });
      }

      // Delete existing answers for this student exam
      await StudentAnswer.destroy({
        where: { studentExamId: studentExam.id },
      });

      // Process answers and calculate score
      let totalScore = 0;
      let correctAnswersCount = 0;

      const answerPromises = answers.map(async (answer) => {
        const question = questions.find(
          (q) => q.id === answer.questionId || q.questionNumber === answer.questionNumber
        );

        if (!question) {
          console.warn(`Question not found for answer:`, answer);
          return null;
        }

        const isCorrect = checkAnswer(
          answer.selectedAnswer,
          question.correctAnswer,
          question.questionType
        );

        if (isCorrect) {
          totalScore += question.marks || 1;
          correctAnswersCount++;
        }

        return StudentAnswer.create({
          studentExamId: studentExam.id,
          questionId: question.id,
          // Persist the selected answer into the defined 'answer' column
          answer: answer.selectedAnswer,
          isCorrect,
          marksAwarded: isCorrect ? (question.marks || 1) : 0,
        });
      });

      await Promise.all(answerPromises);

      // Update student exam with final score
      await studentExam.update({ score: totalScore });

      const totalQuestions = questions.length;
      const percentage = totalQuestions > 0 ? (correctAnswersCount / totalQuestions) * 100 : 0;

      return {
        success: true,
        message: 'Offline exam graded successfully',
        studentExamId: studentExam.id,
        totalScore,
        correctAnswers: correctAnswersCount,
        totalQuestions,
        percentage: parseFloat(percentage.toFixed(2)),
      };
    } catch (error) {
      console.error('Error submitting offline exam:', error);
      return {
        success: false,
        message: `Failed to grade exam: ${error.message}`,
      };
    }
  },
};

const deleteOfflineExamSubmissionMutation = {
  type: AdminOfflineExamSubmissionResponseType,
  args: {
    studentExamId: { type: GraphQLInt },
  },
  async resolve(_, { studentExamId }) {
    try {
      // Find student exam
      const studentExam = await StudentExam.findByPk(studentExamId, {
        include: [
          {
            model: User,
            as: 'student',
            attributes: ['isOnlineExam'],
          },
        ],
      });

      if (!studentExam) {
        return {
          success: false,
          message: 'Student exam record not found',
        };
      }

      // Check if student is offline
      if (studentExam.student.isOnlineExam) {
        return {
          success: false,
          message: 'Cannot delete online exam submissions',
        };
      }

      // Delete answers first (cascade should handle this, but being explicit)
      await StudentAnswer.destroy({
        where: { studentExamId },
      });

      // Delete student exam
      await studentExam.destroy();

      return {
        success: true,
        message: 'Exam submission deleted successfully',
        studentExamId,
      };
    } catch (error) {
      console.error('Error deleting offline exam submission:', error);
      return {
        success: false,
        message: `Failed to delete exam submission: ${error.message}`,
      };
    }
  },
};

module.exports = {
  submitOfflineExamByAdminMutation,
  deleteOfflineExamSubmissionMutation,
};
