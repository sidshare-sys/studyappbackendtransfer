const { GraphQLList, GraphQLInt } = require('graphql');
const db = require('../models');
const AdminExamType = require('../types/AdminExamType');

// Lists admin exam runs for the logged-in admin, optionally filtered by examId
const getAdminExamRuns = {
  type: new GraphQLList(AdminExamType),
  args: {
    examId: { type: GraphQLInt },
    limit: { type: GraphQLInt },
    offset: { type: GraphQLInt },
  },
  resolve: async (parent, { examId, limit, offset }, { user }) => {
    if (!user) {
      throw new Error('Unauthorized');
    }
    const where = { adminId: user.id };
    if (examId) where.examId = examId;

    const runs = await db.AdminExam.findAll({
      where,
      order: [
        ['submittedAt', 'DESC'],
        ['startedAt', 'DESC'],
      ],
      limit: limit || null,
      offset: offset || 0,
      include: [{ model: db.AdminAnswer, as: 'answers' }],
    });
    return runs;
  }
};

module.exports = { getAdminExamRuns };

