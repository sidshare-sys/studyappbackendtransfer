const { GraphQLNonNull } = require('graphql');
const { AdminExam, Exam } = require('../models');
const AdminStartExamInputType = require('../types/AdminStartExamInputType');
const AdminStartExamResponseType = require('../types/AdminStartExamResponseType');

const startAdminExam = {
  type: AdminStartExamResponseType,
  args: {
    input: { type: new GraphQLNonNull(AdminStartExamInputType) }
  },
  resolve: async (parent, { input }, { user }) => {
    const { examId } = input;

    if (!user) {
      return { success: false, message: 'Unauthorized', adminExamId: null, startedAt: null, status: null };
    }

    try {
      // Check if exam exists
      const exam = await Exam.findByPk(examId);
      if (!exam) {
        return { success: false, message: 'Exam not found', adminExamId: null, startedAt: null, status: null };
      }

      const adminId = user.id;

      // Check if admin already has a running exam for this exam
      const existingAdminExam = await AdminExam.findOne({
        where: { examId, adminId, status: 'IN_PROGRESS' }
      });

      if (existingAdminExam) {
        return {
          success: false,
          message: 'Exam is already running for this admin',
          adminExamId: existingAdminExam.id,
          startedAt: existingAdminExam.startedAt,
          status: existingAdminExam.status
        };
      }

      // Check if admin has already completed this exam
      const completedExam = await AdminExam.findOne({
        where: { examId, adminId, status: 'COMPLETED' }
      });

      if (completedExam) {
        return {
          success: false,
          message: 'Exam already completed by this admin',
          adminExamId: completedExam.id,
          startedAt: completedExam.startedAt,
          status: completedExam.status
        };
      }

      // Create new admin exam record
      const created = await AdminExam.create({
        examId,
        adminId,
        status: 'IN_PROGRESS',
        startedAt: new Date(),
      });

      return {
        success: true,
        message: 'Admin exam started',
        adminExamId: created.id,
        startedAt: created.startedAt,
        status: created.status
      };
    } catch (error) {
      return { success: false, message: error.message, adminExamId: null, startedAt: null, status: null };
    }
  }
};

module.exports = { startAdminExam };