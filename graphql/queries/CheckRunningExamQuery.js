const { GraphQLObjectType, GraphQLString, GraphQLBoolean, GraphQLInt, GraphQLNonNull } = require('graphql');
const { StudentExam, Exam } = require('../models');

// Response type for running exam check
const RunningExamStatusType = new GraphQLObjectType({
  name: 'RunningExamStatus',
  description: 'Status of running exam for a student',
  fields: () => ({
    isRunning: {
      type: GraphQLBoolean,
      description: 'Whether an exam is currently running for this student'
    },
    examId: {
      type: GraphQLInt,
      description: 'ID of the running exam (if any)'
    },
    examTitle: {
      type: GraphQLString,
      description: 'Title of the running exam (if any)'
    },
    studentExamId: {
      type: GraphQLInt,
      description: 'ID of the student exam record (if any)'
    },
    startedAt: {
      type: GraphQLString,
      description: 'When the exam was started (if any)'
    },
    message: {
      type: GraphQLString,
      description: 'Status message'
    }
  })
});

const checkRunningExam = {
  type: RunningExamStatusType,
  args: {
    studentId: { 
      type: new GraphQLNonNull(GraphQLInt),
      description: 'ID of the student to check'
    },
    examId: {
      type: GraphQLInt,
      description: 'Optional: Check for specific exam ID'
    }
  },
  resolve: async (parent, { studentId, examId }) => {
    try {
      // Build where condition
      const whereCondition = {
        studentId,
        status: 'IN_PROGRESS'
      };

      // If examId is provided, check for that specific exam
      if (examId) {
        whereCondition.examId = examId;
      }

      // Find any running exam for this student
      const runningStudentExam = await StudentExam.findOne({
        where: whereCondition,
        include: [{
          model: Exam,
          as: 'exam',
          attributes: ['id', 'title']
        }],
        order: [['startedAt', 'DESC']] // Get the most recent one
      });

      if (runningStudentExam) {
        return {
          isRunning: true,
          examId: runningStudentExam.examId,
          examTitle: runningStudentExam.exam ? runningStudentExam.exam.title : 'Unknown Exam',
          studentExamId: runningStudentExam.id,
          startedAt: runningStudentExam.startedAt.toISOString(),
          message: examId 
            ? 'This exam is already running for this student'
            : 'Student has a running exam'
        };
      } else {
        return {
          isRunning: false,
          examId: null,
          examTitle: null,
          studentExamId: null,
          startedAt: null,
          message: 'No running exam found for this student'
        };
      }

    } catch (error) {
      console.error('Error checking running exam:', error);
      return {
        isRunning: false,
        examId: null,
        examTitle: null,
        studentExamId: null,
        startedAt: null,
        message: 'Error checking exam status: ' + error.message
      };
    }
  }
};

module.exports = { checkRunningExam };