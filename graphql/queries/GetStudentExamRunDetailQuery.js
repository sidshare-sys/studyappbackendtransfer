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
const CaseStudyParagraphType = require("../types/CaseStudyParagraphType");

const OptionType = new GraphQLObjectType({
  name: 'StudentPreviewOption',
  fields: {
    id: { type: GraphQLString },
    text: { type: GraphQLString },
  },
});

const StudentExamQuestionResultType = new GraphQLObjectType({
  name: 'StudentExamQuestionResult',
  fields: () => ({
    questionId: { type: GraphQLInt },
    questionNumber: { type: GraphQLInt },
    questionText: { type: GraphQLString },
    questionType: { type: GraphQLString },
    options: { type: new GraphQLList(OptionType) },
    correctAnswer: { type: GraphQLString },
    submittedAnswer: { type: GraphQLString },
    isCorrect: { type: GraphQLBoolean },
    marks: { type: GraphQLFloat },
    marksAwarded: { type: GraphQLFloat },
    paragraph: { type: CaseStudyParagraphType },
  }),
});

// Group type to allow UI to render: paragraph followed by ranged questions
const CaseStudyGroupType = new GraphQLObjectType({
  name: 'CaseStudyGroup',
  fields: () => ({
    paragraph: { type: CaseStudyParagraphType },
    rangeStart: { type: GraphQLInt },
    rangeEnd: { type: GraphQLInt },
    questions: { type: new GraphQLList(StudentExamQuestionResultType) },
  }),
});

const StudentExamRunDetailType = new GraphQLObjectType({
  name: 'StudentExamRunDetail',
  fields: () => ({
    studentId: { type: GraphQLInt },
    examId: { type: GraphQLInt },
    examTitle: { type: GraphQLString },
    startedAt: { type: GraphQLString },
    submittedAt: { type: GraphQLString },
    timeTakenSec: { type: GraphQLInt },
    score: { type: GraphQLFloat },
    totalQuestions: { type: GraphQLInt },
    items: { type: new GraphQLList(StudentExamQuestionResultType) },
    paragraphGroups: { type: new GraphQLList(CaseStudyGroupType) },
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
    return String(answer).replace(/^"|"$/g, '');
  }
  try {
    return JSON.stringify(answer);
  } catch {
    return String(answer);
  }
}

const getStudentExamRunDetail = {
  type: StudentExamRunDetailType,
  args: {
    studentId: { type: new GraphQLNonNull(GraphQLInt) },
    examId: { type: new GraphQLNonNull(GraphQLInt) },
  },
  resolve: async (parent, { studentId, examId }) => {
    // Fetch exam meta first
    const exam = await db.Exam.findByPk(examId);

    // Fetch questions for the exam (always available for preview)
    const questions = await db.Question.findAll({
      where: { examId },
      order: [['questionNumber', 'ASC']],
    });

    // Prefetch case study paragraphs for efficient per-question mapping
    const paragraphs = await db.CaseStudyParagraph.findAll({
      where: { examId },
      order: [['paragraphNumber', 'ASC']],
    });

    // Try to find an existing student exam run (IN_PROGRESS or COMPLETED)
    const studentExam = await db.StudentExam.findOne({
      where: { studentId, examId },
      order: [
        ['submittedAt', 'DESC'],
        ['startedAt', 'DESC'],
        ['createdAt', 'DESC'],
      ],
    });

    // Fetch student's answers only if a run exists
    const answers = studentExam
      ? await db.StudentAnswer.findAll({ where: { studentExamId: studentExam.id } })
      : [];

    const byQid = new Map(answers.map((a) => [a.questionId, a]));
    const byQnum = new Map();
    for (const a of answers) {
      try {
        const payload = typeof a.answer === 'string' ? JSON.parse(a.answer) : a.answer;
        if (payload && payload.questionNumber != null) {
          byQnum.set(Number(payload.questionNumber), a);
        }
      } catch {}
    }

    const items = questions.map((q) => {
      const ans = byQid.get(q.id) || byQnum.get(q.questionNumber);
      const opts = parseOptions(q.options).map((o) => ({ id: o.id, text: o.text }));
      const correct = normalizeAnswerToString(q.correctAnswer);

      // Find matching paragraph by questionNumber range
      const para = paragraphs.find((p) => {
        const start = Number(p.rangeStart);
        const end = Number(p.rangeEnd);
        const qn = Number(q.questionNumber);
        return !Number.isNaN(start) && !Number.isNaN(end) && !Number.isNaN(qn) && start <= qn && end >= qn;
      }) || null;

      let submittedAnswer = '';
      if (ans && ans.answer) {
        try {
          const parsed = typeof ans.answer === 'string' ? JSON.parse(ans.answer) : ans.answer;
          const sel = parsed && parsed.selectedAnswer ? String(parsed.selectedAnswer) : '';
          const txt = parsed && parsed.textAnswer ? String(parsed.textAnswer) : '';
          submittedAnswer = sel || txt || '';
        } catch {
          submittedAnswer = normalizeAnswerToString(ans.answer);
        }
      }

      return {
        questionId: q.id,
        questionNumber: q.questionNumber,
        questionText: q.questionText,
        questionType: q.questionType,
        options: opts,
        correctAnswer: correct,
        submittedAnswer,
        isCorrect: ans ? !!ans.isCorrect : null,
        marks: Number(q.marks || 0),
        marksAwarded: ans ? Number(ans.marksAwarded || 0) : 0,
        paragraph: para,
      };
    });

    // Build paragraph groups: show one paragraph, then its ranged questions
    const paragraphGroups = paragraphs
      .map((p) => {
        const qs = items
          .filter((it) => {
            const qn = Number(it.questionNumber);
            return qn >= Number(p.rangeStart) && qn <= Number(p.rangeEnd);
          })
          .sort((a, b) => Number(a.questionNumber) - Number(b.questionNumber));
        return {
          paragraph: p,
          rangeStart: Number(p.rangeStart),
          rangeEnd: Number(p.rangeEnd),
          questions: qs,
        };
      })
      .filter((g) => g.questions.length > 0);

    return {
      studentId,
      examId,
      examTitle: exam ? exam.title : null,
      startedAt: studentExam ? studentExam.startedAt : null,
      submittedAt: studentExam ? studentExam.submittedAt : null,
      timeTakenSec: studentExam ? studentExam.timeTakenSec : null,
      score: studentExam ? studentExam.score : 0,
      totalQuestions: questions.length,
      items,
      paragraphGroups,
    };
  },
};

module.exports = { getStudentExamRunDetail };