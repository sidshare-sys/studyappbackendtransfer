const { GraphQLNonNull } = require("graphql");
const { AdminExamSubmissionInputType } = require("../types/AdminExamSubmissionInputType");
const AdminExamSubmissionResponseType = require("../types/AdminExamSubmissionResponseType");
const db = require("../models");

const submitAdminExam = {
  type: AdminExamSubmissionResponseType,
  args: {
    input: { type: new GraphQLNonNull(AdminExamSubmissionInputType) },
  },
  resolve: async (parent, { input }, { user }) => {
    if (!user) {
      return { success: false, message: 'Unauthorized', adminExamId: null, totalScore: 0, examTotalMarks: 0, correctAnswers: 0, totalQuestions: 0, percentage: 0, submittedAt: null };
    }

    const transaction = await db.sequelize.transaction();
    try {
      const { examId, answers = [], totalTimeTakenSec = 0, submissionType } = input;
      const adminId = user.id;

      // Get exam details to check duration
      const exam = await db.Exam.findByPk(examId, { transaction });
      if (!exam) {
        throw new Error("Exam not found");
      }

      // Check or create admin exam record
      let adminExam = await db.AdminExam.findOne({
        where: { examId, adminId },
        transaction
      });

      if (!adminExam) {
        adminExam = await db.AdminExam.create({
          examId,
          adminId,
          status: 'IN_PROGRESS',
          startedAt: new Date(),
        }, { transaction });
      }


      // Process answers and compute score
      let totalScore = 0;
      let correctAnswers = 0;
      const totalQuestions = answers.length;

      for (const ans of answers) {
        const question = await db.Question.findByPk(ans.questionId, { transaction });
        if (!question) {
          throw new Error(`Question not found: ${ans.questionId}`);
        }

        // Prepare student answer shape
        const preparedAnswer = prepareAnswer(ans, question.questionType);
        const correctAnswerParsed = parseStoredAnswer(question.correctAnswer);
        const isCorrect = checkAnswer(preparedAnswer, correctAnswerParsed, question.questionType);
        const marksAwarded = isCorrect ? (question.marks || 0) : 0;

        // Upsert admin answer
        const existing = await db.AdminAnswer.findOne({
          where: { adminExamId: adminExam.id, questionId: ans.questionId },
          transaction
        });

        if (existing) {
          await existing.update({ answer: preparedAnswer, isCorrect, marksAwarded }, { transaction });
        } else {
          await db.AdminAnswer.create({
            adminExamId: adminExam.id,
            questionId: ans.questionId,
            answer: preparedAnswer,
            isCorrect,
            marksAwarded,
          }, { transaction });
        }

        totalScore += marksAwarded;
        if (isCorrect) correctAnswers += 1;
      }

      // Derive accurate total marks for the exam (prefer configured totalMarks; fallback to sum of question marks)
      const questionsForTotal = await db.Question.findAll({
        where: { examId },
        attributes: ['marks'],
        transaction
      });
      const derivedTotalMarks = questionsForTotal.reduce((sum, q) => {
        const m = q.marks;
        if (m === null || m === undefined || isNaN(m)) return sum;
        return sum + Number(m);
      }, 0);
      const examTotalMarks = (Number(exam.totalMarks) > 0 ? Number(exam.totalMarks) : derivedTotalMarks);
      const percentage = examTotalMarks > 0 ? (totalScore / examTotalMarks) * 100 : 0;

      // Update admin exam record
      await adminExam.update({
        status: 'COMPLETED',
        submittedAt: new Date(),
        score: totalScore,
        timeTakenSec: totalTimeTakenSec,
      }, { transaction });

      await transaction.commit();
      return {
        success: true,
        message: 'Admin exam submitted successfully',
        adminExamId: adminExam.id,
        totalScore,
        examTotalMarks,
        correctAnswers,
        totalQuestions,
        percentage,
        submittedAt: adminExam.submittedAt.toISOString(),
      };
    } catch (error) {
      await transaction.rollback();
      return { success: false, message: error.message, adminExamId: null, totalScore: 0, examTotalMarks: 0, correctAnswers: 0, totalQuestions: 0, percentage: 0, submittedAt: null };
    }
  }
};

// Helpers
function parseStoredAnswer(text) {
  if (!text) return null;
  try {
    const parsed = typeof text === 'string' ? JSON.parse(text) : text;
    return parsed;
  } catch (e) {
    return text;
  }
}

function prepareAnswer(ans, questionType) {
  if (questionType === 'MCQ') {
    // MCQ uses selectedAnswer: single letter or array
    if (!ans.selectedAnswer) return null;
    try {
      const parsed = JSON.parse(ans.selectedAnswer);
      return parsed;
    } catch (e) {
      return ans.selectedAnswer;
    }
  }
  if (questionType === 'FILL_BLANK') {
    return ans.textAnswer || '';
  }
  return ans.textAnswer || ans.selectedAnswer || null;
}

function checkAnswer(studentAnswer, correctAnswer, questionType) {
  if (questionType === 'MCQ') {
    if (Array.isArray(correctAnswer)) {
      const sa = Array.isArray(studentAnswer) ? studentAnswer.slice().sort() : [studentAnswer];
      return JSON.stringify(sa) === JSON.stringify(correctAnswer.slice().sort());
    }
    return studentAnswer === correctAnswer;
  }
  if (questionType === 'FILL_BLANK') {
    const normalizedStudent = String(studentAnswer || '').trim().toLowerCase();
    if (Array.isArray(correctAnswer)) {
      return correctAnswer.some(ans => String(ans).trim().toLowerCase() === normalizedStudent);
    }
    return String(correctAnswer || '').trim().toLowerCase() === normalizedStudent;
  }
  return false;
}

module.exports = { submitAdminExam };