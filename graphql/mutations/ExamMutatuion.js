const { GraphQLString, GraphQLInt, GraphQLBoolean, GraphQLList, GraphQLFloat ,GraphQLObjectType} = require("graphql");
const QuestionType = require("../types/QuestionType");
const StudentExamType = require("../types/StudentExamType");
const StudentAnswerType = require("../types/StudentAnswerType");
const { Exam, Question, StudentExam, StudentAnswer } = require("../models");
const ExamType = new GraphQLObjectType({
  name: "Exam",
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
    examDate: { type: GraphQLString },
    examTime: { type: GraphQLString },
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
// Create Exam
const createExam = {
  type: ExamType,
  args: {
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
    examDate: { type: GraphQLString },
    examTime: { type: GraphQLString },
  },
  resolve: async (_, args) => {
    try {
      return await Exam.create(args);
    } catch (error) {
      throw new Error(error.message);
    }
  },
};

// Update Exam
const updateExam = {
  type: ExamType,
  args: {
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
    examDate: { type: GraphQLString },
    examTime: { type: GraphQLString },
  },
  resolve: async (_, { id, ...updates }) => {
    await Exam.update(updates, { where: { id } });
    return await Exam.findByPk(id);
  },
};

// Delete Exam
const deleteExam = {
  type: GraphQLString,
  args: { id: { type: GraphQLInt } },
  resolve: async (_, { id }) => {
    await Exam.destroy({ where: { id } });
    return "Exam deleted successfully";
  },
};

  // Create Question
  const createQuestion = {
    type: QuestionType,
    args: {
      examId: { type: GraphQLInt },
      questionIndex: { type: GraphQLInt },
      questionText: { type: GraphQLString },
      questionType: { type: GraphQLString },
      options: { type: GraphQLString }, 
      correctAnswer: { type: GraphQLString }, 
      marks: { type: GraphQLFloat },
    },
    resolve: async (_, args) => {
      try {
        const questionData = {
          ...args,
          options: args.options ? JSON.parse(args.options) : null,
          correctAnswer: JSON.parse(args.correctAnswer),
        };
        
        return await Question.create(questionData);
      } catch (error) {
        throw new Error(error.message);
      }
    },
  };

// Update Question
const updateQuestion = {
  type: QuestionType,
  args: {
    id: { type: GraphQLInt },
    questionText: { type: GraphQLString },
    questionType: { type: GraphQLString },
    options: { type: GraphQLString }, // JSON string
    correctAnswer: { type: GraphQLString }, // JSON string
    marks: { type: GraphQLFloat },
  },
  resolve: async (_, { id, options, correctAnswer, ...updates }) => {
    const updateData = { ...updates };
    
    if (options) updateData.options = JSON.parse(options);
    if (correctAnswer) updateData.correctAnswer = JSON.parse(correctAnswer);
    
    await Question.update(updateData, { where: { id } });
    return await Question.findByPk(id);
  },
};

// Delete Question
const deleteQuestion = {
  type: GraphQLString,
  args: { id: { type: GraphQLInt } },
  resolve: async (_, { id }) => {
    await Question.destroy({ where: { id } });
    return "Question deleted successfully";
  },
};

// Start Exam (for student)
const startExam = {
  type: StudentExamType,
  args: {
    examId: { type: GraphQLInt },
    studentId: { type: GraphQLInt },
  },
  resolve: async (_, { examId, studentId }) => {
    try {
      // Check if student already started this exam
      let studentExam = await StudentExam.findOne({
        where: { examId, studentId }
      });

      if (studentExam) {
        // If already completed, don't allow restart
        if (studentExam.status === 'COMPLETED') {
          throw new Error('Exam already completed');
        }
        // If in progress, return existing record
        return studentExam;
      }

      // Create new student exam record
      studentExam = await StudentExam.create({
        examId,
        studentId,
        status: 'IN_PROGRESS',
        startedAt: new Date(),
      });

      return studentExam;
    } catch (error) {
      throw new Error(error.message);
    }
  },
};

// Submit Answer (for individual questions)
const submitAnswer = {
  type: StudentAnswerType,
  args: {
    studentExamId: { type: GraphQLInt },
    questionId: { type: GraphQLInt },
    answer: { type: GraphQLString }, // JSON string
  },
  resolve: async (_, { studentExamId, questionId, answer }) => {
    try {
      const parsedAnswer = JSON.parse(answer);
      
      // Check if answer already exists
      let studentAnswer = await StudentAnswer.findOne({
        where: { studentExamId, questionId }
      });

      const question = await Question.findByPk(questionId);
      if (!question) {
        throw new Error('Question not found');
      }

      // Check if answer is correct
      const isCorrect = checkAnswer(parsedAnswer, question.correctAnswer, question.questionType);
      const marksAwarded = isCorrect ? question.marks : 0;

      if (studentAnswer) {
        // Update existing answer
        await studentAnswer.update({
          answer: parsedAnswer,
          isCorrect,
          marksAwarded,
        });
      } else {
        // Create new answer
        studentAnswer = await StudentAnswer.create({
          studentExamId,
          questionId,
          answer: parsedAnswer,
          isCorrect,
          marksAwarded,
        });
      }

      return studentAnswer;
    } catch (error) {
      throw new Error(error.message);
    }
  },
};

// Submit Complete Exam
const submitExam = {
  type: StudentExamType,
  args: {
    studentExamId: { type: GraphQLInt },
  },
  resolve: async (_, { studentExamId }) => {
    try {
      const studentExam = await StudentExam.findByPk(studentExamId);
      if (!studentExam) {
        throw new Error('Student exam not found');
      }

      // Calculate total score
      const answers = await StudentAnswer.findAll({
        where: { studentExamId }
      });

      const totalScore = answers.reduce((sum, ans) => sum + ans.marksAwarded, 0);
      
      // Calculate time taken
      const timeTakenSec = Math.floor((new Date() - new Date(studentExam.startedAt)) / 1000);

      // Update student exam
      await studentExam.update({
        status: 'COMPLETED',
        submittedAt: new Date(),
        score: totalScore,
        timeTakenSec,
      });

      return studentExam;
    } catch (error) {
      throw new Error(error.message);
    }
  },
};

// Helper function to check answers
function checkAnswer(studentAnswer, correctAnswer, questionType) {
  if (questionType === 'MCQ') {
    if (Array.isArray(correctAnswer)) {
      // Multiple correct answers
      return JSON.stringify(studentAnswer.sort()) === JSON.stringify(correctAnswer.sort());
    }
    // Single correct answer
    return studentAnswer === correctAnswer;
  }
  
  if (questionType === 'FILL_BLANK') {
    // Normalize and compare
    const normalizedStudent = String(studentAnswer).trim().toLowerCase();
    
    if (Array.isArray(correctAnswer)) {
      return correctAnswer.some(ans => 
        String(ans).trim().toLowerCase() === normalizedStudent
      );
    }
    
    return String(correctAnswer).trim().toLowerCase() === normalizedStudent;
  }
  
  return false;
}

module.exports = { 
  createExam,
  updateExam, 
  deleteExam,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  startExam,
  submitAnswer,
  submitExam
};
