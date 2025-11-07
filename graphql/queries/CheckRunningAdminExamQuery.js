const { GraphQLObjectType, GraphQLBoolean, GraphQLString, GraphQLInt, GraphQLNonNull } = require('graphql');
const { AdminExam, Exam } = require('../models');

const RunningAdminExamStatusType = new GraphQLObjectType({
  name: 'RunningAdminExamStatus',
  fields: () => ({
    isRunning: { type: GraphQLBoolean },
    examId: { type: GraphQLInt },
    examTitle: { type: GraphQLString },
    adminExamId: { type: GraphQLInt },
    startedAt: { type: GraphQLString },
  })
});

const checkRunningAdminExam = {
  type: RunningAdminExamStatusType,
  args: {
    examId: { type: GraphQLInt }
  },
  resolve: async (parent, args, { user }) => {
    if (!user) {
      return { isRunning: false, examId: null, examTitle: null, adminExamId: null, startedAt: null };
    }

    const adminId = user.id;
    const where = args.examId ? { examId: args.examId, adminId, status: 'IN_PROGRESS' } : { adminId, status: 'IN_PROGRESS' };

    const adminExam = await AdminExam.findOne({ where });
    if (!adminExam) {
      return { isRunning: false, examId: null, examTitle: null, adminExamId: null, startedAt: null };
    }

    const exam = await Exam.findByPk(adminExam.examId);
    return {
      isRunning: true,
      examId: adminExam.examId,
      examTitle: exam ? exam.title : null,
      adminExamId: adminExam.id,
      startedAt: adminExam.startedAt,
    };
  }
};

module.exports = { checkRunningAdminExam };