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
    showAnswerkey: { type: GraphQLBoolean },
    showCertificate: { type: GraphQLBoolean },
    examDate: { type: GraphQLString },
    examTime: { type: GraphQLString },
    zoneId: { type: GraphQLInt },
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
    showAnswerkey: { type: GraphQLBoolean },
    showCertificate: { type: GraphQLBoolean },
    certificateDeclareDate: { type: GraphQLString },
    country: { type: GraphQLString },
    class: { type: GraphQLString },
    examDate: { type: GraphQLString },
    examTime: { type: GraphQLString },
    zoneId: { type: GraphQLInt },
  },
  resolve: async (_, args) => {
    try {
      // Validate: totalMarks should be at least equal to totalQuestions
      const tq = Number(args.totalQuestions) || 0;
      const tm = Number(args.totalMarks) || 0;
      if (tq > 0 && tm < tq) {
        throw new Error(`Total marks (${tm}) must be at least equal to total questions (${tq}). Each question needs minimum 1 mark.`);
      }

      // Check for duplicate exam only when publishing
      if (args.published && args.class && args.country && args.examCategory) {
        const existingExam = await Exam.findOne({
          where: {
            class: args.class,
            country: args.country,
            examCategory: args.examCategory,
            published: true
          }
        });

        if (existingExam) {
          throw new Error(`An exam with the same class (${args.class}), country (${args.country}), and category (${args.examCategory}) already exists and is published.`);
        }
      }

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
    showAnswerkey: { type: GraphQLBoolean },
    showCertificate: { type: GraphQLBoolean },
    certificateDeclareDate: { type: GraphQLString },
    country: { type: GraphQLString },
    class: { type: GraphQLString },
    examDate: { type: GraphQLString },
    examTime: { type: GraphQLString },
    zoneId: { type: GraphQLInt },
  },
  resolve: async (_, { id, ...updates }) => {
    try {
      // Fetch existing exam to compute effective values
      const existingExam = await Exam.findByPk(id);
      if (!existingExam) {
        throw new Error("Exam not found");
      }

      // Validate: totalMarks should be at least equal to totalQuestions
      const tq = updates.totalQuestions !== undefined ? Number(updates.totalQuestions) : (Number(existingExam.totalQuestions) || 0);
      const tm = updates.totalMarks !== undefined ? Number(updates.totalMarks) : (Number(existingExam.totalMarks) || 0);
      if (tq > 0 && tm < tq) {
        throw new Error(`Total marks (${tm}) must be at least equal to total questions (${tq}). Each question needs minimum 1 mark.`);
      }

      // Check for duplicate exam only when publishing
      if (updates.published && updates.class && updates.country && updates.examCategory) {
        const existingExam = await Exam.findOne({
          where: {
            class: updates.class,
            country: updates.country,
            examCategory: updates.examCategory,
            published: true,
            id: { [require('sequelize').Op.ne]: id } // Exclude current exam from check
          }
        });

        if (existingExam) {
          throw new Error(`An exam with the same class (${updates.class}), country (${updates.country}), and category (${updates.examCategory}) already exists and is published.`);
        }
      }

      await Exam.update(updates, { where: { id } });
      return await Exam.findByPk(id);
    } catch (error) {
      throw new Error(error.message);
    }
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
        // Fetch the exam to check limits
        const exam = await Exam.findByPk(args.examId);
        if (!exam) {
          throw new Error("Exam not found");
        }

        // Get current questions for this exam
        const currentQuestions = await Question.findAll({
          where: { examId: args.examId }
        });

        // Check total questions limit
        if (currentQuestions.length >= exam.totalQuestions) {
          throw new Error(`Cannot add more questions. Maximum allowed questions for this exam is ${exam.totalQuestions}.`);
        }

        // Calculate current total marks
        const currentTotalMarks = currentQuestions.reduce((sum, question) => {
          const marks = question.marks;
          if (marks === null || marks === undefined || isNaN(marks)) {
            return sum;
          }
          return sum + Number(marks);
        }, 0);
        
        // Check total marks limit
        const newTotalMarks = currentTotalMarks + (args.marks || 0);
        if (newTotalMarks > exam.totalMarks) {
          throw new Error(`Cannot add question. Total marks would exceed the exam limit of ${exam.totalMarks}. Current total: ${currentTotalMarks}, Adding: ${args.marks || 0}`);
        }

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
    try {
      // If marks are being updated, validate against exam limits
      if (updates.marks !== undefined) {
        // Get the current question to find its exam
        const currentQuestion = await Question.findByPk(id);
        if (!currentQuestion) {
          throw new Error("Question not found");
        }

        // Get the exam details
        const exam = await Exam.findByPk(currentQuestion.examId);
        if (!exam) {
          throw new Error("Associated exam not found");
        }

        // Get all other questions in the same exam (excluding current question)
        const otherQuestions = await Question.findAll({
          where: { 
            examId: currentQuestion.examId,
            id: { [require('sequelize').Op.ne]: id }
          }
        });

        // Calculate total marks of other questions
        const otherQuestionsMarks = otherQuestions.reduce((sum, question) => {
          const marks = question.marks;
          if (marks === null || marks === undefined || isNaN(marks)) {
            return sum;
          }
          return sum + Number(marks);
        }, 0);
        
        // Check if new total would exceed exam limit
        const newTotalMarks = otherQuestionsMarks + (updates.marks || 0);
        if (newTotalMarks > exam.totalMarks) {
          throw new Error(`Cannot update question marks. Total marks would exceed the exam limit of ${exam.totalMarks}. Other questions total: ${otherQuestionsMarks}, New marks: ${updates.marks || 0}`);
        }
      }

      const updateData = { ...updates };
      
      if (options) updateData.options = JSON.parse(options);
      if (correctAnswer) updateData.correctAnswer = JSON.parse(correctAnswer);
      
      await Question.update(updateData, { where: { id } });
      return await Question.findByPk(id);
    } catch (error) {
      throw new Error(error.message);
    }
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
