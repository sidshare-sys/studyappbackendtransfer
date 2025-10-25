const { GraphQLNonNull } = require('graphql');
const { StudentExam, Exam } = require('../models');
const StartExamInputType = require('../types/StartExamInputType');
const StartExamResponseType = require('../types/StartExamResponseType');

const startExam = {
  type: StartExamResponseType,
  args: {
    input: { type: new GraphQLNonNull(StartExamInputType) }
  },
  resolve: async (parent, { input }) => {
    const { examId, studentId } = input;

    try {
      // Check if exam exists
      const exam = await Exam.findByPk(examId);
      if (!exam) {
        return {
          success: false,
          message: 'Exam not found',
          studentExamId: null,
          startedAt: null,
          status: null
        };
      }

      // Check if student already has a running exam for this exam
      const existingStudentExam = await StudentExam.findOne({
        where: {
          examId,
          studentId,
          status: 'IN_PROGRESS'
        }
      });

      if (existingStudentExam) {
        return {
          success: false,
          message: 'Exam is already running for this student',
          studentExamId: existingStudentExam.id,
          startedAt: existingStudentExam.startedAt,
          status: existingStudentExam.status
        };
      }

      // Check if student has already completed this exam
      const completedExam = await StudentExam.findOne({
        where: {
          examId,
          studentId,
          status: 'COMPLETED'
        }
      });

      if (completedExam) {
        return {
          success: false,
          message: 'Exam has already been completed by this student',
          studentExamId: completedExam.id,
          startedAt: completedExam.startedAt,
          status: completedExam.status
        };
      }

      // Create new student exam record with IN_PROGRESS status
      const currentTime = new Date();
      const studentExam = await StudentExam.create({
        examId,
        studentId,
        status: 'IN_PROGRESS',
        startedAt: currentTime,
        submittedAt: null,
        score: null,
        timeTakenSec: null
      });

      return {
        success: true,
        message: 'Exam started successfully',
        studentExamId: studentExam.id,
        startedAt: studentExam.startedAt.toISOString(),
        status: studentExam.status
      };

    } catch (error) {
      console.error('Error starting exam:', error);
      return {
        success: false,
        message: 'Failed to start exam: ' + error.message,
        studentExamId: null,
        startedAt: null,
        status: null
      };
    }
  }
};

module.exports = { startExam };