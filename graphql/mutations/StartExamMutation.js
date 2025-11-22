const { GraphQLNonNull } = require('graphql');
const { StudentExam, Exam } = require('../models');
const StartExamInputType = require('../types/StartExamInputType');
const StartExamResponseType = require('../types/StartExamResponseType');
const moment = require('moment-timezone');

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

      // Validate scheduled start time against current Indian time (Asia/Kolkata)
      if (exam.examDate && exam.examTime) {
        const timeRaw = String(exam.examTime).trim();

        // Detect whether time is 12-hour with AM/PM or 24-hour, and whether it includes seconds
        const hasAmPm = /\b(am|pm)\b/i.test(timeRaw);
        const hasSeconds = timeRaw.split(':').length === 3;
        const timeFormat = hasAmPm
          ? (hasSeconds ? 'YYYY-MM-DD hh:mm:ss A' : 'YYYY-MM-DD hh:mm A')
          : (hasSeconds ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD HH:mm');

        const scheduledStartIST = moment.tz(`${exam.examDate} ${timeRaw}`, timeFormat, 'Asia/Kolkata');
        const nowIST = moment().tz('Asia/Kolkata');

        if (!scheduledStartIST.isValid()) {
          return {
            success: false,
            // message: `Invalid scheduled time format: ${exam.examDate} ${timeRaw}. Expected formats like 'YYYY-MM-DD hh:mm A' or 'YYYY-MM-DD HH:mm'.`,
            message: 'Wait until your exam time to start the exam',
            studentExamId: null,
            startedAt: null,
            status: null
          };
        }

        const windowStart = scheduledStartIST.clone();
        const windowEnd = scheduledStartIST.clone().add(15, 'minutes');
        if (nowIST.isBefore(windowStart)) {
          return {
            success: false,
            message: 'Wait until your scheduled exam time to start',
            studentExamId: null,
            startedAt: null,
            status: null
          };
        }
        if (nowIST.isAfter(windowEnd)) {
          return {
            success: false,
            message: 'Start window closed. You can start only within the first 15 minutes of the scheduled time',
            studentExamId: null,
            startedAt: null,
            status: null
          };
        }
      }

      // Create new student exam record with IN_PROGRESS status
      // const currentTime = new Date();
      // Use Asia/Kolkata timezone for accurate local start time recording
      const startedAtIST = moment().tz('Asia/Kolkata').format('YYYY-MM-DD HH:mm:ss');
      const studentExam = await StudentExam.create({
        examId,
        studentId,
        status: 'IN_PROGRESS',
        //  startedAt: currentTime,
        startedAt: startedAtIST,
        submittedAt: null,
        score: null,
        timeTakenSec: null
      });

      return {
        success: true,
        message: 'Exam started successfully',
        studentExamId: studentExam.id,
        // startedAt: studentExam.startedAt.toISOString(),
        // Return timestamp formatted in Asia/Kolkata timezone for consistency
        startedAt: moment(studentExam.startedAt).tz('Asia/Kolkata').format('YYYY-MM-DD HH:mm:ss'),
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