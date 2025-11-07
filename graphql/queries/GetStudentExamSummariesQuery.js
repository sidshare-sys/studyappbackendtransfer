const { GraphQLList, GraphQLInt, GraphQLString } = require('graphql');
const StudentExamSummaryType = require('../types/StudentExamSummaryType');
const { StudentExam, Exam, User } = require('../models');

// Lists student exam summaries combining student info and exam details.
// Optional filters keep parity with existing query styles and avoid breaking consumers.
const getStudentExamSummaries = {
  type: new GraphQLList(StudentExamSummaryType),
  args: {
    examId: { type: GraphQLInt },
    status: { type: GraphQLString }, // NOT_STARTED | IN_PROGRESS | COMPLETED
    limit: { type: GraphQLInt },
    offset: { type: GraphQLInt },
  },
  resolve: async (parent, { examId, status, limit, offset }) => {
    const where = {};
    if (examId) where.examId = examId;
    if (status) where.status = status;

    const rows = await StudentExam.findAll({
      where,
      order: [
        ['submittedAt', 'DESC'],
        ['startedAt', 'DESC'],
        ['createdAt', 'DESC'],
      ],
      limit: limit || null,
      offset: offset || 0,
      include: [
        { 
          model: Exam, 
          as: 'exam',
          attributes: ['id', 'title', 'examCategory']
        },
        {
          model: User,
          as: 'student',
          attributes: ['id', 'fullname', 'email', 'mobile', 'country', 'class']
        }
      ]
    });

    // Map to flat summaries to keep the type simple and robust
    return rows
      .filter(r => r.exam && r.student)
      .map(r => ({
        studentId: r.studentId,
        studentName: r.student.fullname,
        studentEmail: r.student.email,
        studentMobile: r.student.mobile,
        studentCountry: r.student.country,
        studentClass: r.student.class,
        examId: r.examId,
        examTitle: r.exam.title,
        examCategory: r.exam.examCategory,
        status: r.status,
        startedAt: r.startedAt,
        submittedAt: r.submittedAt,
        score: Number(r.score || 0),
      }));
  }
};

module.exports = { getStudentExamSummaries };