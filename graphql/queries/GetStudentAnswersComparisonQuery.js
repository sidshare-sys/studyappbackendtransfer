const { GraphQLList, GraphQLInt } = require('graphql');
const StudentAnswerComparisonItemType = require('../types/StudentAnswerComparisonItemType');
const { StudentExam, StudentAnswer, Question } = require('../models');

// Returns a list of items, each containing student's selected answer and the correct answer for a question
const getStudentAnswersComparison = {
  type: new GraphQLList(StudentAnswerComparisonItemType),
  args: {
    studentId: { type: GraphQLInt },
    examId: { type: GraphQLInt },
  },
  async resolve(_, { studentId, examId }) {
    if (!studentId || !examId) {
      return [];
    }

    // Find the student's exam record
    const studentExam = await StudentExam.findOne({ where: { studentId, examId } });
    if (!studentExam) {
      // No attempts yet
      return [];
    }

    // Fetch all questions for the exam and all answers for the student exam
    const [questions, answers] = await Promise.all([
      Question.findAll({
        where: { examId },
        attributes: ['id', 'questionNumber', 'questionText', 'questionType', 'options', 'marks', 'correctAnswer'],
        order: [['questionNumber', 'ASC']],
      }),
      StudentAnswer.findAll({
        where: { studentExamId: studentExam.id },
        attributes: ['questionId', 'answer', 'isCorrect', 'marksAwarded'],
      }),
    ]);

    const answerByQuestionId = new Map();
    for (const a of answers) {
      answerByQuestionId.set(a.questionId, a);
    }

    const items = questions.map((q) => {
      const a = answerByQuestionId.get(q.id) || null;
      return {
        questionId: q.id,
        questionNumber: q.questionNumber,
        questionText: q.questionText,
        questionType: q.questionType,
        marks: q.marks,
        options: q.options != null ? q.options : null,
        studentAnswer: a && a.answer != null ? a.answer : null,
        correctAnswer: q.correctAnswer != null ? q.correctAnswer : null,
        isCorrect: a ? a.isCorrect : null,
        marksAwarded: a ? a.marksAwarded : null,
      };
    });

    return items;
  },
};

module.exports = { getStudentAnswersComparison };