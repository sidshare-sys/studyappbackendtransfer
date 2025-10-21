const {
  GraphQLObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLBoolean,
  GraphQLFloat,
  GraphQLList,
  GraphQLNonNull
} = require("graphql");

const { Op } = require("sequelize");
const { Exam, Question, ExamPackage, StudentAnswer } = require("../models");


const QuestionType = new GraphQLObjectType({
  name: "QuestionQuery",
  fields: () => ({
    id: { type: GraphQLInt },
    examId: { type: GraphQLInt },
    questionIndex: { type: GraphQLInt },
    questionText: { type: GraphQLString },
    questionType: { type: GraphQLString },
    options: {
      type: GraphQLString,
      resolve: (parent) => parent.options ? JSON.stringify(parent.options) : null
    },
    correctAnswer: {
      type: GraphQLString,
      resolve: (parent) => parent.correctAnswer ? JSON.stringify(parent.correctAnswer) : null
    },
    marks: { type: GraphQLFloat },
    createdAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
  }),
});

// ExamType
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
        return await Question.findAll({
          where: { examId: parent.id },
          order: [["questionIndex", "ASC"]],
        });
      },
    },
  }),
});

// ExamListResponseType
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

// ---------------------------- RESOLVERS ----------------------------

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
      include: [
        {
          model: ExamPackage,
          as: "package",
          attributes: ["id", "name"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });
  },
};

// Get all exams (admin)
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
      include: [
        {
          model: ExamPackage,
          as: "package",
          attributes: ["id", "name"],
        },
      ],
      order: [["createdAt", "DESC"]],
      limit,
      offset,
    });

    return { rows, count };
  },
};

// Get exam by ID
const getExamById = {
  type: ExamType,
  args: { id: { type: GraphQLInt } },
  resolve: async (_, { id }) => {
    return await Exam.findByPk(id, {
      include: [
        {
          model: ExamPackage,
          as: "package",
          attributes: ["id", "name"],
        },
      ],
    });
  },
};

// Get paginated exam questions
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
      order: [["questionIndex", "ASC"]],
      limit: pageSize,
      offset,
    });

    const parsedQuestions = rows.map((q) => ({
      ...q.dataValues,
      options: typeof q.options === "string" ? JSON.parse(q.options) : q.options,
    }));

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

// Get question by index
const getQuestionByIndex = {
  type: QuestionType,
  args: {
    examId: { type: GraphQLInt },
    questionIndex: { type: GraphQLInt },
  },
  resolve: async (_, { examId, questionIndex }) => {
    const question = await Question.findOne({ where: { examId, questionIndex } });
    if (!question) return null;

    return {
      ...question.dataValues,
      options: typeof question.options === "string" ? JSON.parse(question.options) : question.options,
    };
  },
};

module.exports = {
  // Types
  ExamType,
  QuestionType,
  PaginatedQuestionsType,
  ExamListResponseType,


  getAllExams,
  getExamById,
  getExamsByPackageAndClass,
  getExamQuestions,
  getQuestionByIndex,
};
