const { GraphQLInt, GraphQLString } = require('graphql');
const StudentExamSummaryListResponseType = require('../types/StudentExamSummaryListResponseType');
const { StudentExam, Exam, User, Zone, School } = require('../models');

// Lists student exam summaries combining student info and exam details.
// Optional filters keep parity with existing query styles and avoid breaking consumers.
const getStudentExamSummaries = {
  type: StudentExamSummaryListResponseType,
  args: {
    examId: { type: GraphQLInt },
    status: { type: GraphQLString }, // NOT_STARTED | IN_PROGRESS | COMPLETED
    studentClass: { type: GraphQLString }, // Filter by class
    country: { type: GraphQLString }, // Filter by country
    passStatus: { type: GraphQLString }, // PASS | FAIL (based on 60% threshold)
    examCategory: { type: GraphQLString }, // mock | mock2 | mock3 | round-1 | round-2
    zoneId: { type: GraphQLInt }, // Filter by zone
    schoolId: { type: GraphQLInt }, // Filter by school
    page: { type: GraphQLInt }, // Page number (1-based)
    pageSize: { type: GraphQLInt }, // Items per page
  },
  resolve: async (_parent, { examId, status, studentClass, country, passStatus, examCategory, zoneId, schoolId, page = 1, pageSize = 10 }) => {
    const where = {};
    const userWhere = {};
    const examWhere = {};
    
    // StudentExam filters
    if (examId) where.examId = examId;
    if (status) where.status = status;

    // User filters
    if (studentClass) userWhere.class = studentClass;
    if (country) userWhere.country = country;
    if (zoneId) userWhere.zoneId = zoneId;
    if (schoolId) userWhere.schoolId = schoolId;

    // Exam filters
    if (examCategory) examWhere.examCategory = examCategory;

    // Calculate offset from page number
    const currentPage = Math.max(1, page);
    const limit = Math.max(1, pageSize);
    const offset = (currentPage - 1) * limit;

    // Get total count first (optimized - no attributes needed for count)
    const totalCount = await StudentExam.count({
      where,
      distinct: true,
      col: 'id',
      include: [
        { 
          model: Exam, 
          as: 'exam',
          attributes: [],
          where: Object.keys(examWhere).length > 0 ? examWhere : undefined,
          required: true
        },
        {
          model: User,
          as: 'student',
          attributes: [],
          where: Object.keys(userWhere).length > 0 ? userWhere : undefined,
          required: true
        }
      ]
    });

    // Get paginated rows - only fetch required fields
    const rows = await StudentExam.findAll({
      where,
      attributes: [
        'id',
        'studentId',
        'examId',
        'status',
        'startedAt',
        'submittedAt',
        'score'
      ],
      order: [
        ['submittedAt', 'DESC'],
        ['startedAt', 'DESC'],
        ['createdAt', 'DESC'],
      ],
      limit,
      offset,
      include: [
        { 
          model: Exam, 
          as: 'exam',
          attributes: ['id', 'title', 'examCategory', 'totalMarks'],
          where: Object.keys(examWhere).length > 0 ? examWhere : undefined,
          required: true
        },
        {
          model: User,
          as: 'student',
          attributes: ['id', 'fullname', 'email', 'mobile', 'country', 'class', 'zoneId', 'schoolId'],
          where: Object.keys(userWhere).length > 0 ? userWhere : undefined,
          required: true,
          include: [
            {
              model: Zone,
              as: 'zone',
              attributes: ['id', 'name'],
              required: false
            },
            {
              model: School,
              as: 'school',
              attributes: ['id', 'name'],
              required: false
            }
          ]
        }
      ]
    });

    // Map to flat summaries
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
          studentZoneId: r.student.zoneId,
          studentZoneName: r.student.zone ? r.student.zone.name : null,
          studentSchoolId: r.student.schoolId,
          studentSchoolName: r.student.school ? r.student.school.name : null,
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

    // Calculate total pages
    const totalPages = Math.ceil(totalCount / limit);

    return {
      rows: results,
      totalCount,
      totalPages,
      currentPage,
      pageSize: limit
    };
  }
};

module.exports = { getStudentExamSummaries };
