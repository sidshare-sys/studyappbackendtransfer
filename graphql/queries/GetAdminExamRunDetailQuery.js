const {
  GraphQLObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLFloat,
  GraphQLList,
  GraphQLNonNull,
  GraphQLBoolean,
} = require('graphql');
const db = require('../models');

const OptionType = new GraphQLObjectType({
  name: 'AdminPreviewOption',
  fields: {
    id: { type: GraphQLString },
    text: { type: GraphQLString },
  },
});

const AdminExamQuestionDiffType = new GraphQLObjectType({
  name: 'AdminExamQuestionDiff',
  fields: () => ({
    questionId: { type: GraphQLInt },
    questionNumber: { type: GraphQLInt },
    questionText: { type: GraphQLString },
    questionType: { type: GraphQLString },
    options: { type: new GraphQLList(OptionType) },
    correctAnswer: { type: GraphQLString }, // stringified (or primitive) answer
    submittedAnswer: { type: GraphQLString }, // stringified (or primitive)
    isCorrect: { type: GraphQLBoolean },
    marks: { type: GraphQLFloat },
    marksAwarded: { type: GraphQLFloat },
  }),
});

const AdminExamRunDetailType = new GraphQLObjectType({
  name: 'AdminExamRunDetail',
  fields: () => ({
    adminExamId: { type: GraphQLInt },
    examId: { type: GraphQLInt },
    examTitle: { type: GraphQLString },
    startedAt: { type: GraphQLString },
    submittedAt: { type: GraphQLString },
    timeTakenSec: { type: GraphQLInt },
    score: { type: GraphQLFloat },
    totalQuestions: { type: GraphQLInt },
    items: { type: new GraphQLList(AdminExamQuestionDiffType) },
  }),
});

function parseOptions(options) {
  if (!options) return [];
  if (Array.isArray(options)) return options;
  if (typeof options === 'string') {
    try { return JSON.parse(options); } catch { return []; }
  }
  return [];
}

function normalizeAnswerToString(answer) {
  if (answer === null || answer === undefined) return '';
  if (typeof answer === 'string') {
    // unwrap quotes like "B"
    return String(answer).replace(/^"|"$/g, '');
  }
  try {
    return JSON.stringify(answer);
  } catch {
    return String(answer);
  }
}

const getAdminExamRunDetail = {
  type: AdminExamRunDetailType,
  args: {
    adminExamId: { type: new GraphQLNonNull(GraphQLInt) },
  },
  resolve: async (parent, { adminExamId }, { user }) => {
    if (!user) {
      throw new Error('Unauthorized');
    }
    const adminExam = await db.AdminExam.findByPk(adminExamId);
    if (!adminExam || adminExam.adminId !== user.id) {
      throw new Error('Admin exam run not found');
    }

    const exam = await db.Exam.findByPk(adminExam.examId);
    const questions = await db.Question.findAll({
      where: { examId: adminExam.examId },
      order: [['questionNumber', 'ASC']],
    });
    const answers = await db.AdminAnswer.findAll({
      where: { adminExamId },
    });

    const byQid = new Map(answers.map((a) => [a.questionId, a]));

    const items = questions.map((q) => {
      const ans = byQid.get(q.id);
      const opts = parseOptions(q.options).map((o) => ({ id: o.id, text: o.text }));
      const correct = normalizeAnswerToString(q.correctAnswer);
      const submitted = normalizeAnswerToString(ans ? ans.answer : null);
      return {
        questionId: q.id,
        questionNumber: q.questionNumber,
        questionText: q.questionText,
        questionType: q.questionType,
        options: opts,
        correctAnswer: correct,
        submittedAnswer: submitted,
        isCorrect: ans ? !!ans.isCorrect : null,
        marks: Number(q.marks || 0),
        marksAwarded: ans ? Number(ans.marksAwarded || 0) : 0,
      };
    });

    return {
      adminExamId: adminExam.id,
      examId: adminExam.examId,
      examTitle: exam ? exam.title : null,
      startedAt: adminExam.startedAt,
      submittedAt: adminExam.submittedAt,
      timeTakenSec: adminExam.timeTakenSec,
      score: adminExam.score,
      totalQuestions: questions.length,
      items,
    };
  },
};

module.exports = { getAdminExamRunDetail };