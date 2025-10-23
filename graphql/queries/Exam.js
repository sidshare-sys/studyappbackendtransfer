const {
  GraphQLObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLBoolean,
  GraphQLFloat,
  GraphQLList
} = require("graphql");

const { Op } = require("sequelize");
const { Exam, Question, ExamPackage } = require("../models");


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

  // Detect image
  // if (question.questionText && /<img\s+.*src=/.test(question.questionText)) {
  //   isImage = true;
  // }
if (!isImage && Array.isArray(options)) {
  isImage = options.some(
    (opt) => opt.text && /<img\s*[^>]*>/.test(opt.text)
  );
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
    country: { type: GraphQLString },
    class: { type: GraphQLString },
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
    limit: { type: GraphQLInt },
    offset: { type: GraphQLInt },
  },
  resolve: async (_, { search, classId, examCategory, limit = 10, offset = 0 }) => {
    const where = {};
    if (search) where.title = { [Op.like]: `%${search}%` };
    if (classId) where.classId = classId;
    if (examCategory) where.examCategory = examCategory;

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

    const parsedQuestions = rows.map(parseQuestionData);

    return {
      questions: parsedQuestions,
      totalQuestions: count,
      currentPage: page,
      totalPages: Math.ceil(count / pageSize),
      hasNext: page < Math.ceil(count / pageSize),
      hasPrevious: page > 1,
    };
  },
};

const getQuestionByNumber = {
  type: QuestionType,
  args: {
    examId: { type: GraphQLInt },
    questionNumber: { type: GraphQLInt },
  },
  resolve: async (_, { examId, questionNumber }) => {
    const question = await Question.findOne({ where: { examId, questionNumber } });
    if (!question) return null;
    return parseQuestionData(question);
  },
};

// ----------------- EXPORT -----------------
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
