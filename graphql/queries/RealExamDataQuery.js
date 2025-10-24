const { GraphQLInt, GraphQLNonNull } = require("graphql");
const RealExamDataResponseType = require("../types/RealExamDataResponseType");
const { StudentExam, Exam, StudentAnswer, Question } = require("../models");

// Returns real exam data for a student
const getUserExamData = {
  type: RealExamDataResponseType,
  args: {
    studentId: { type: new GraphQLNonNull(GraphQLInt) },
    examId: { type: GraphQLInt }, // Optional: if not provided, get the most recent completed exam
  },
  async resolve(_, { studentId, examId }) {
    try {
      // Build where condition for StudentExam
      const whereCondition = {
        studentId,
        status: 'COMPLETED'
      };

      // If examId is provided, filter by it
      if (examId) {
        whereCondition.examId = examId;
      }

      // Find the most recent completed exam for this student
      const studentExam = await StudentExam.findOne({
        where: whereCondition,
        include: [{
          model: Exam,
          as: 'exam',
          attributes: ['id', 'title', 'examCategory', 'examDate', 'examTime', 'totalQuestions', 'totalMarks']
        }],
        order: [['submittedAt', 'DESC']] // Get the most recent completed exam
      });

      if (!studentExam) {
        return {
          success: false,
          examId: examId || null,
          message: "No completed exam found for this student",
          data: null,
        };
      }

      // Get all answers for this student exam
      const studentAnswers = await StudentAnswer.findAll({
        where: { studentExamId: studentExam.id },
        include: [{
          model: Question,
          as: 'question',
          attributes: ['id', 'marks']
        }]
      });

      // Calculate scoring metrics
      const totalQuestions = studentExam.exam.totalQuestions || studentAnswers.length;
      const correctAnswers = studentAnswers.filter(answer => answer.isCorrect).length;
      const incorrectAnswers = totalQuestions - correctAnswers;
      const totalMarks = studentExam.score || 0;
      const totalPossibleMarks = studentExam.exam.totalMarks || studentAnswers.reduce((sum, answer) => sum + (answer.question?.marks || 0), 0);
      
      // Calculate percentage
      const percentage = totalPossibleMarks > 0 ? (totalMarks / totalPossibleMarks) * 100 : 0;
      
      // Determine result based on 60% passing condition
      const result = percentage >= 60 ? "pass" : "failed";

      // Determine status
      const status = "completed";

      // Format date and time
      const examDate = studentExam.exam.examDate || studentExam.submittedAt;
      const formattedDate = examDate ? new Date(examDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
      const examTime = studentExam.exam.examTime || "10:00";

      return {
        success: true,
        examId: studentExam.examId,
        message: "Real exam data retrieved successfully",
        data: {
          name: studentExam.exam.title || "Exam",
          type: studentExam.exam.examCategory || "mock",
          date: formattedDate,
          time: examTime,
          status: status,
          marks: totalMarks,
          totalQuestions: totalQuestions,
          correctAnswers: correctAnswers,
          incorrectAnswers: incorrectAnswers,
          percentage: Math.round(percentage * 100) / 100, // Round to 2 decimal places
          result: result,
        },
      };
    } catch (error) {
      console.error('Error fetching real exam data:', error);
      return {
        success: false,
        examId: examId || null,
        message: `Error retrieving exam data: ${error.message}`,
        data: null,
      };
    }
  },
};

module.exports = { getUserExamData };