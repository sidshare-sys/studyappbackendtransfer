const { GraphQLList, GraphQLInt, GraphQLString } = require('graphql');
const StudentExamSummaryType = require('../types/StudentExamSummaryType');
const { StudentExam, Exam, User } = require('../models');
const { Op } = require('sequelize');

// Lists student exam summaries combining student info and exam details.
// Optional filters keep parity with existing query styles and avoid breaking consumers.
const getStudentExamSummaries = {
  type: new GraphQLList(StudentExamSummaryType),
  args: {
    examId: { type: GraphQLInt },
    status: { type: GraphQLString }, // NOT_STARTED | IN_PROGRESS | COMPLETED
    studentClass: { type: GraphQLString }, // Filter by class
    country: { type: GraphQLString }, // Filter by country
    passStatus: { type: GraphQLString }, // PASS | FAIL (based on 60% threshold)
    examCategory: { type: GraphQLString }, // mock | mock2 | mock3 | round-1 | round-2
    limit: { type: GraphQLInt },
    offset: { type: GraphQLInt },
  },
  resolve: async (_parent, { examId, status, studentClass, country, passStatus, examCategory, limit, offset }) => {
    const where = {};
    const userWhere = {};
    const examWhere = {};
    
    // StudentExam filters
    if (examId) where.examId = examId;
    if (status) where.status = status;

    // User filters
    if (studentClass) userWhere.class = studentClass;
    if (country) userWhere.country = country;

    // Exam filters
    if (examCategory) examWhere.examCategory = examCategory;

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
          attributes: ['id', 'title', 'examCategory', 'totalMarks'],
          where: Object.keys(examWhere).length > 0 ? examWhere : undefined
        },
        {
          model: User,
          as: 'student',
          attributes: ['id', 'fullname', 'email', 'mobile', 'country', 'class'],
          where: Object.keys(userWhere).length > 0 ? userWhere : undefined
        }
      ]
    });

    // Map to flat summaries and apply pass/fail filter
    let results = rows
      .filter(r => r.exam && r.student)
      .map(r => {
        const totalMarks = r.exam.totalMarks || 0;
        const score = Number(r.score || 0);
        const percentage = totalMarks > 0 ? (score / totalMarks) * 100 : 0;
        const passThreshold = r.exam.examCategory === 'round-2' ? 80 : 60;
        const isPassed = percentage >= passThreshold;

        return {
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
          score: score,
          totalMarks: totalMarks,
          percentage: percentage,
          isPassed: isPassed
        };
      });

    // Apply pass/fail filter if specified
    if (passStatus) {
      if (passStatus.toUpperCase() === 'PASS') {
        results = results.filter(r => r.isPassed && r.status === 'COMPLETED');
      } else if (passStatus.toUpperCase() === 'FAIL') {
        results = results.filter(r => !r.isPassed && r.status === 'COMPLETED');
      }
    }

    return results;
  }
};

module.exports = { getStudentExamSummaries };
