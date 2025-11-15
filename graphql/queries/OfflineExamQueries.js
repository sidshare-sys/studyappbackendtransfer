const { GraphQLInt, GraphQLString, GraphQLBoolean } = require('graphql');
const { Op } = require('sequelize');
const {
  OfflineStudentListResponseType,
  StudentExamsForOfflineResponseType,
} = require('../types/OfflineExamTypes');
const { User, Exam, StudentExam, Question } = require('../models');

const getOfflineStudentsQuery = {
  type: OfflineStudentListResponseType,
  args: {
    classFilter: { type: GraphQLString },
    countryFilter: { type: GraphQLString },
    isOnlineExam: { type: GraphQLBoolean },
    page: { type: GraphQLInt },
    limit: { type: GraphQLInt },
  },
  async resolve(_, { classFilter, countryFilter, isOnlineExam, page = 1, limit = 20 }) {
    try {
      // Build filter conditions - only show paid and verified students
      const whereConditions = {
        isPaid: true,
        isVerified: true,
      };

      // Add class filter if provided
      if (classFilter && classFilter !== '') {
        whereConditions.class = classFilter;
      }

      // Add country filter if provided
      if (countryFilter && countryFilter !== '') {
        whereConditions.country = countryFilter;
      }

      // Add online/offline filter if provided
      if (isOnlineExam !== undefined && isOnlineExam !== null) {
        whereConditions.isOnlineExam = isOnlineExam;
      }

      const offset = (page - 1) * limit;

      // Fetch students with pagination
      const { count, rows: students } = await User.findAndCountAll({
        where: whereConditions,
        attributes: ['id', 'fullname', 'email', 'mobile', 'class', 'country', 'isOnlineExam', 'isPaid', 'isVerified'],
        limit,
        offset,
        order: [['fullname', 'ASC']],
      });

      return {
        success: true,
        message: 'Students fetched successfully',
        students,
        total: count,
      };
    } catch (error) {
      console.error('Error fetching offline students:', error);
      return {
        success: false,
        message: `Failed to fetch students: ${error.message}`,
        students: [],
        total: 0,
      };
    }
  },
};

const getStudentExamsForOfflineQuery = {
  type: StudentExamsForOfflineResponseType,
  args: {
    studentId: { type: GraphQLInt },
  },
  async resolve(_, { studentId }) {
    try {
      // Get student info
      const student = await User.findByPk(studentId, {
        attributes: ['id', 'fullname', 'class', 'country', 'isOnlineExam'],
      });

      if (!student) {
        return {
          success: false,
          message: 'Student not found',
          studentId: null,
          studentName: null,
          exams: [],
        };
      }

      // Get all exams for student's class and country
      const exams = await Exam.findAll({
        where: {
          class: student.class,
          country: student.country,
          published: true,
        },
        attributes: ['id', 'title', 'examCategory', 'duration', 'totalMarks'],
        order: [['createdAt', 'DESC']],
      });

      // Get student exam records
      const studentExams = await StudentExam.findAll({
        where: {
          studentId,
        },
        attributes: ['id', 'examId', 'status', 'score', 'startedAt', 'submittedAt', 'adminId'],
      });

      // Map exams with student exam data
      const examSummaries = await Promise.all(
        exams.map(async (exam) => {
          const studentExam = studentExams.find((se) => se.examId === exam.id);
          const totalQuestions = await Question.count({ where: { examId: exam.id } });

          // Compute robust totalMarks: use exam.totalMarks, else sum of question marks, else questions count
          let computedTotalMarks =
            typeof exam.totalMarks === 'number' && exam.totalMarks > 0 ? exam.totalMarks : null;
          if (!computedTotalMarks) {
            const sumMarks = await Question.sum('marks', { where: { examId: exam.id } });
            if (typeof sumMarks === 'number' && sumMarks > 0) {
              computedTotalMarks = Math.round(sumMarks);
            } else if (totalQuestions > 0) {
              computedTotalMarks = totalQuestions;
            } else {
              computedTotalMarks = null;
            }
          }

          return {
            studentExamId: studentExam?.id || null,
            examId: exam.id,
            examTitle: exam.title,
            examCategory: exam.examCategory,
            status: studentExam?.status || 'NOT_STARTED',
            score: studentExam?.score || 0,
            totalMarks: computedTotalMarks,
            totalQuestions,
            startedAt: studentExam?.startedAt ? studentExam.startedAt.toISOString() : null,
            submittedAt: studentExam?.submittedAt ? studentExam.submittedAt.toISOString() : null,
            gradedByAdminId: studentExam?.adminId || null,
            canBeGraded: !student.isOnlineExam,
          };
        })
      );

      return {
        success: true,
        message: 'Student exams fetched successfully',
        studentId: student.id,
        studentName: student.fullname,
        exams: examSummaries,
      };
    } catch (error) {
      console.error('Error fetching student exams:', error);
      return {
        success: false,
        message: `Failed to fetch student exams: ${error.message}`,
        studentId: null,
        studentName: null,
        exams: [],
      };
    }
  },
};

module.exports = {
  getOfflineStudentsQuery,
  getStudentExamsForOfflineQuery,
};
