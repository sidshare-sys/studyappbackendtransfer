const { GraphQLNonNull } = require("graphql");
const { ExamSubmissionInputType } = require("../types/ExamSubmissionInputType");
const ExamSubmissionResponseType = require("../types/ExamSubmissionResponseType");
const db = require("../models");
const moment = require('moment-timezone');

const submitExam = {
  type: ExamSubmissionResponseType,
  args: {
    input: { type: new GraphQLNonNull(ExamSubmissionInputType) },
  },
  resolve: async (parent, { input }) => {
    const transaction = await db.sequelize.transaction();
    
    try {
      const { examId, studentId, answers, totalTimeTakenSec, submissionType } = input;

      // Get exam details to check duration
      const exam = await db.Exam.findByPk(examId, { transaction });
      if (!exam) {
        throw new Error("Exam not found");
      }

      // Check if student exam record exists
      let studentExam = await db.StudentExam.findOne({
        where: { examId, studentId },
        transaction
      });

      // If no record exists, create one
      if (!studentExam) {
        studentExam = await db.StudentExam.create({
          examId,
          studentId,
          status: 'IN_PROGRESS',
          startedAt: new Date(),
        }, { transaction });
      }

      // Duration validation: Check if exam is being submitted within allowed time
      // if (studentExam.startedAt) {
      //   const startTime = new Date(studentExam.startedAt);
      //   const currentTime = new Date();
      //   const timeDifferenceMinutes = (currentTime - startTime) / (1000 * 60); // Convert to minutes
      //   const allowedDurationMinutes = exam.duration || 30; // Default to 30 minutes if not set

      //   if (timeDifferenceMinutes > allowedDurationMinutes) {
      //   const graceSeconds = 5;
      //   const allowedDurationWithGraceMinutes = allowedDurationMinutes + (graceSeconds / 60);

      //   if (timeDifferenceMinutes > allowedDurationWithGraceMinutes) {
      //     throw new Error(`Time limit exceeded. Exam duration is ${allowedDurationMinutes} minutes, but ${Math.round(timeDifferenceMinutes)} minutes have passed since start.`);
      //   }
      // }

      // Get all questions for this exam to validate answers
      const examQuestions = await db.Question.findAll({
        where: { examId },
        order: [['questionNumber', 'ASC']],
        transaction
      });

      let totalScore = 0;
      let correctAnswers = 0;
      const processedAnswers = [];

      // Process each submitted answer
      for (const answerData of answers || []) {
        const question = examQuestions.find(q => q.id === answerData.questionId);
        
        if (!question) {
          continue; // Skip if question not found
        }

        // Determine the submitted answer
        let submittedAnswer = answerData.selectedAnswer || answerData.textAnswer || '';
        
        // Check if answer is correct
        const isCorrect = submittedAnswer.toLowerCase() === question.correctAnswer.toLowerCase();
        const marksAwarded = isCorrect ? question.marks : 0;
        
        if (isCorrect) {
          correctAnswers++;
          totalScore += marksAwarded;
        }

        // Store the answer in database
        const studentAnswer = await db.StudentAnswer.findOne({
          where: {
            studentExamId: studentExam.id,
            questionId: question.id
          },
          transaction
        });

        const answerPayload = {
          studentExamId: studentExam.id,
          questionId: question.id,
          answer: JSON.stringify({
            selectedAnswer: answerData.selectedAnswer,
            textAnswer: answerData.textAnswer,
            questionNumber: answerData.questionNumber,
            timeTakenSec: answerData.timeTakenSec
          }),
          isCorrect,
          marksAwarded
        };

        if (studentAnswer) {
          await studentAnswer.update(answerPayload, { transaction });
        } else {
          await db.StudentAnswer.create(answerPayload, { transaction });
        }

        processedAnswers.push({
          questionId: question.id,
          isCorrect,
          marksAwarded
        });
      }

     // const totalPossibleMarks = examQuestions.reduce((sum, q) => sum + q.marks, 0);
      // Calculate percentage
      const totalPossibleMarks = examQuestions.reduce((sum, q) => {
        const marks = q.marks;
        if (marks === null || marks === undefined || isNaN(marks)) {
          return sum;
        }
        return sum + Number(marks);
      }, 0);
      const percentage = totalPossibleMarks > 0 ? (totalScore / totalPossibleMarks) * 100 : 0;

      // Update student exam record
      // const submittedAt = new Date();
      // Use Asia/Kolkata timezone for accurate local submission time recording
      const submittedAtIST = moment().tz('Asia/Kolkata').format('YYYY-MM-DD HH:mm:ss');
      await studentExam.update({
        status: 'COMPLETED',
        submittedAt: submittedAtIST,
        score: totalScore,
        timeTakenSec: totalTimeTakenSec || 0
      }, { transaction });

      await transaction.commit();

      return {
        success: true,
        message: "Exam submitted successfully",
        studentExamId: studentExam.id,
        totalScore,
        correctAnswers,
        totalQuestions: examQuestions.length,
        percentage: Math.round(percentage * 100) / 100, // Round to 2 decimal places
        // submittedAt: submittedAt.toISOString(),
        // Return timestamp formatted in Asia/Kolkata timezone for consistency
        submittedAt: submittedAtIST
      };

    } catch (error) {
      await transaction.rollback();
      console.error("Error submitting exam:", error);
      
      return {
        success: false,
        message: error.message || "Failed to submit exam",
        studentExamId: null,
        totalScore: 0,
        correctAnswers: 0,
        totalQuestions: 0,
        percentage: 0,
        submittedAt: null
      };
    }
  },
};

module.exports = { submitExam };