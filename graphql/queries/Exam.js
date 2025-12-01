const {
  GraphQLObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLBoolean,
  GraphQLFloat,
  GraphQLList
} = require("graphql");

const { Op } = require("sequelize");
const { Exam, Question, ExamPackage, StudentExamQuestions, CaseStudyParagraph } = require("../models");
const QuestionByNumberResponseType = require("../types/QuestionByNumberResponseType");


function parseQuestionData(question) {
  let options = [];
  let correctAnswer = null;
  let isImage = false;

  // Parse options
  if (question.options) {
    if (typeof question.options === "string") {
      try {
        const parsed = JSON.parse(question.options);
        if (Array.isArray(parsed)) {
          options = parsed.map(opt => ({
            id: opt.id,
            text: opt.text,
          }));
        }
      } catch {
        options = [];
      }
    } else if (Array.isArray(question.options)) {
      options = question.options;
    }
  }

  // Parse correctAnswer
  if (question.correctAnswer) {
    if (typeof question.correctAnswer === "string") {
      correctAnswer = question.correctAnswer.replace(/^"(.*)"$/, "$1");
    } else {
      correctAnswer = question.correctAnswer;
    }
  }

  // Detect image in question text and options
  // Check question text for images (proper img tags with src attribute)
  if (question.questionText && /<img\s+[^>]*src\s*=\s*["'][^"']+["'][^>]*>/i.test(question.questionText)) {
    isImage = true;
  }

  // Check options for various image formats
  if (!isImage && Array.isArray(options)) {
    isImage = options.some((opt) => {
      if (!opt.text) return false;
      
      const text = opt.text.toString();
      
      // Check for HTML img tags with src attribute (proper images only)
      if (/<img\s+[^>]*src\s*=\s*["'][^"']+["'][^>]*>/i.test(text)) {
        return true;
      }
      
      // Check for base64 image data URLs
      if (/data:image\/[^;]+;base64,/i.test(text)) {
        return true;
      }
      
      // Check for blob URLs
      if (/blob:[^"'\s]+/i.test(text)) {
        return true;
      }
      
      // Check for common image file extensions in URLs
      if (/\.(jpg|jpeg|png|gif|bmp|webp|svg)(\?[^"'\s]*)?["'\s>]/i.test(text)) {
        return true;
      }
      
      // Check for image URLs in src attributes
      if (/src\s*=\s*["'][^"']*\.(jpg|jpeg|png|gif|bmp|webp|svg)/i.test(text)) {
        return true;
      }
      
      return false;
    });
  }

  return {
    ...question.dataValues,
    options,
    correctAnswer,
    isImage,
  };
}

// ----------------- GraphQL Types -----------------
const OptionType = new GraphQLObjectType({
  name: "OptionType",
  fields: {
    id: { type: GraphQLString },
    text: { type: GraphQLString },
  },
});

const QuestionType = new GraphQLObjectType({
  name: "QuestionQuery",
  fields: () => ({
    id: { type: GraphQLInt },
    examId: { type: GraphQLInt },
    questionNumber: { type: GraphQLInt },
    questionText: { type: GraphQLString },
    questionType: { type: GraphQLString },
    options: { type: new GraphQLList(OptionType) },
    correctAnswer: { type: GraphQLString },
    marks: { type: GraphQLFloat },
    isImage: { type: GraphQLBoolean, resolve: (parent) => parent.isImage || false },
    createdAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
  }),
});
const QuestionType2 = new GraphQLObjectType({
  name: "QuestionQuery2",
  fields: () => ({
    id: { type: GraphQLInt },
    examId: { type: GraphQLInt },
    questionNumber: { type: GraphQLInt },
    questionText: { type: GraphQLString },
    questionType: { type: GraphQLString },
    options: { type: new GraphQLList(OptionType) },
    correctAnswer: { type: GraphQLString },
    marks: { type: GraphQLFloat },
    isImage: { type: GraphQLBoolean, resolve: (parent) => parent.isImage || false },
    createdAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
  }),
});

const ExamType = new GraphQLObjectType({
  name: "ExamQuery",
  fields: () => ({
    id: { type: GraphQLInt },
    packageId: { type: GraphQLInt },
    title: { type: GraphQLString },
    examType: { type: GraphQLString },
    examCategory: { type: GraphQLString },
    classId: { type: GraphQLInt },
    duration: { type: GraphQLInt },
    totalMarks: { type: GraphQLInt },
    totalQuestions: { type: GraphQLInt },
    published: { type: GraphQLBoolean },
    showAnswerkey: { type: GraphQLBoolean },
    showCertificate: { type: GraphQLBoolean },
    certificateDeclareDate: { type: GraphQLString },
    country: { type: GraphQLString },
    class: { type: GraphQLString },
    examDate: { type: GraphQLString },
    examTime: { type: GraphQLString },
    zoneId: { type: GraphQLInt },
    createdAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
    questions: {
      type: new GraphQLList(QuestionType),
      resolve: async (parent) => {
        const questions = await Question.findAll({
          where: { examId: parent.id },
          order: [["questionNumber", "ASC"]],
        });
        return questions.map(parseQuestionData);
      },
    },
  }),
});

const ExamListResponseType = new GraphQLObjectType({
  name: "ExamListResponse",
  fields: () => ({
    rows: { type: new GraphQLList(ExamType) },
    count: { type: GraphQLInt },
  }),
});

const PaginatedQuestionsType = new GraphQLObjectType({
  name: "PaginatedQuestions",
  fields: () => ({
    questions: { type: new GraphQLList(QuestionType) },
    totalQuestions: { type: GraphQLInt },
    totalMarks: { type: GraphQLInt },
    currentPage: { type: GraphQLInt },
    totalPages: { type: GraphQLInt },
    hasNext: { type: GraphQLBoolean },
    hasPrevious: { type: GraphQLBoolean },
  }),
});

// ----------------- RESOLVERS -----------------
const getExamsByPackageAndClass = {
  type: new GraphQLList(ExamType),
  args: {
    packageId: { type: GraphQLInt },
    classId: { type: GraphQLInt },
    examCategory: { type: GraphQLString },
  },
  resolve: async (_, { packageId, classId, examCategory }) => {
    const where = { packageId, classId, published: true };
    if (examCategory) where.examCategory = examCategory;

    return await Exam.findAll({
      where,
      include: [{ model: ExamPackage, as: "package", attributes: ["id", "name"] }],
      order: [["createdAt", "DESC"]],
    });
  },
};

const getAllExams = {
  type: ExamListResponseType,
  args: {
    search: { type: GraphQLString },
    classId: { type: GraphQLInt },
    examCategory: { type: GraphQLString },
    country: { type: GraphQLString },
    class: { type: GraphQLString },
    zoneId: { type: GraphQLInt },
    limit: { type: GraphQLInt },
    offset: { type: GraphQLInt },
  },
  resolve: async (_, { search, classId, examCategory, country, class: classFilter, zoneId, limit = 10, offset = 0 }) => {
    const where = {};
    if (search) where.title = { [Op.like]: `%${search}%` };
    if (classId) where.classId = classId;
    if (examCategory) where.examCategory = examCategory;
    if (country) where.country = country;
    if (classFilter) where.class = classFilter;
    if (zoneId) where.zoneId = zoneId;

    const { rows, count } = await Exam.findAndCountAll({
      where,
      include: [{ model: ExamPackage, as: "package", attributes: ["id", "name"] }],
      order: [["createdAt", "DESC"]],
      limit,
      offset,
    });

    return { rows, count };
  },
};

const getExamById = {
  type: ExamType,
  args: { id: { type: GraphQLInt } },
  resolve: async (_, { id }) => {
    const exam = await Exam.findByPk(id, {
      include: [{ model: ExamPackage, as: "package", attributes: ["id", "name"] }],
    });
    return exam;
  },
};

const getExamQuestions = {
  type: PaginatedQuestionsType,
  args: {
    examId: { type: GraphQLInt },
    page: { type: GraphQLInt },
    pageSize: { type: GraphQLInt },
  },
  resolve: async (_, { examId, page = 1, pageSize = 1 }) => {
    const offset = (page - 1) * pageSize;
    const { rows, count } = await Question.findAndCountAll({
      where: { examId },
      order: [["questionNumber", "ASC"]],
      limit: pageSize,
      offset,
    });

    // Calculate total marks from all questions in this exam
    const allQuestions = await Question.findAll({
      where: { examId },
      attributes: ['marks']
    });
    const totalMarks = allQuestions.reduce((sum, question) => {
      const marks = question.marks;
      // Handle null, undefined, or invalid marks values
      if (marks === null || marks === undefined || isNaN(marks)) {
        return sum;
      }
      return sum + Number(marks);
    }, 0);

    const parsedQuestions = rows.map(parseQuestionData);

    return {
      questions: parsedQuestions,
      totalQuestions: count,
      totalMarks: totalMarks,
      currentPage: page,
      totalPages: Math.ceil(count / pageSize),
      hasNext: page < Math.ceil(count / pageSize),
      hasPrevious: page > 1,
    };
  },
};

// const getQuestionByNumber = {
//   type: QuestionByNumberResponseType,
//   args: {
//     examId: { type: GraphQLInt },
//     questionNumber: { type: GraphQLInt },
//   },
//   resolve: async (_, { examId, questionNumber }) => {
//     try {
//       // First check if the exam exists
//       const exam = await Exam.findByPk(examId);
//       if (!exam) {
//         return {
//           success: false,
//           message: `Exam with ID ${examId} not found`,
//           question: null,
//         };
//       }

//       // Get total questions count for this exam
//       const totalQuestions = await Question.count({ where: { examId } });
      
//       // Find the specific question
//       const question = await Question.findOne({ where: { examId, questionNumber } });
      
//       if (!question) {
//         return {
//           success: false,
//           message: `Question ${questionNumber} not found in exam "${exam.title}". This exam has ${totalQuestions} questions (1-${totalQuestions}).`,
//           question: null,
//         };
//       }

//       return {
//         success: true,
//         message: "Question retrieved successfully",
//         question: parseQuestionData(question),
//       };
//     } catch (error) {
//       return {
//         success: false,
//         message: `Error retrieving question: ${error.message}`,
//         question: null,
//       };
//     }
//   },
// };

// ----------------- EXPORT -----------------
const getQuestionByNumber = {
  type: QuestionByNumberResponseType,
  args: {
    examId: { type: GraphQLInt },
    // Optional: if not provided, falls back to direct question lookup
    studentId: { type: GraphQLInt },
    questionNumber: { type: GraphQLInt },
  },
  resolve: async (_, { examId, studentId, questionNumber }) => {
    try {
      const exam = await Exam.findByPk(examId);
      if (!exam) {
        return {
          success: false,
          message: `Exam with ID ${examId} not found`,
          question: null,
        };
      }

      // If studentId is not provided, use the non-shuffled direct lookup
      if (!studentId) {
        const totalQuestions = await Question.count({ where: { examId } });
        const question = await Question.findOne({ where: { examId, questionNumber } });
        if (!question) {
          return {
            success: false,
            message: `Question ${questionNumber} not found in exam "${exam.title}". This exam has ${totalQuestions} questions (1-${totalQuestions}).`,
            question: null,
          };
        }
        // Find associated paragraph (if any) by direct questionNumber
        const paragraph = await CaseStudyParagraph.findOne({
          where: {
            examId,
            rangeStart: { [Op.lte]: questionNumber },
            rangeEnd: { [Op.gte]: questionNumber },
          },
          order: [["paragraphNumber", "ASC"]],
        });

        return {
          success: true,
          message: "Question retrieved successfully",
          question: parseQuestionData(question),
          paragraph,
        };
      }

      // Shuffled-per-student order path
      let studentExam = await StudentExamQuestions.findOne({
        where: { studentId, examId },
      });

      if (!studentExam) {
        const allQuestions = await Question.findAll({
          where: { examId },
          attributes: ["id"],
        });

        const questionIds = allQuestions.map((q) => q.id);
        // const shuffled = questionIds.sort(() => Math.random() - 0.5);
        // Toggle shuffle by commenting/uncommenting the sort call on this single line:
        const shuffled = questionIds /* .sort(() => Math.random() - 0.5) */;

        studentExam = await StudentExamQuestions.create({
          studentId,
          examId,
          questionOrder: shuffled,
        });
      }

      // Ensure we have an array of IDs
      let order = studentExam.questionOrder;
      if (typeof order === "string") {
        try {
          order = JSON.parse(order);
        } catch {
          order = [];
        }
      }
      if (!Array.isArray(order)) {
        order = [];
      }

      const totalQuestions = order.length;
      if (questionNumber < 1 || questionNumber > totalQuestions) {
        return {
          success: false,
          message: `Invalid question number. This exam has ${totalQuestions} questions.`,
          question: null,
        };
      }

      const questionId = order[questionNumber - 1];
      const question = await Question.findByPk(questionId);
      if (!question) {
        return {
          success: false,
          message: `Question not found for index ${questionNumber}`,
          question: null,
        };
      }

      // Use the original questionNumber from the question model to resolve paragraph
      const originalNumber = Number(question.questionNumber);
      const paragraph = await CaseStudyParagraph.findOne({
        where: {
          examId,
          rangeStart: { [Op.lte]: originalNumber },
          rangeEnd: { [Op.gte]: originalNumber },
        },
        order: [["paragraphNumber", "ASC"]],
      });

      return {
        success: true,
        message: "Question retrieved successfully",
        question: { ...parseQuestionData(question), questionNumber },
        paragraph,
      };
    } catch (error) {
      return {
        success: false,
        message: `Error retrieving question: ${error.message}`,
        question: null,
      };
    }
  },
};
module.exports = {
  ExamType,
  QuestionType,
  PaginatedQuestionsType,
  ExamListResponseType,

  getAllExams,
  getExamById,
  getExamsByPackageAndClass,
  getExamQuestions,
  getQuestionByNumber,
};
