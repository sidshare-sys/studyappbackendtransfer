const { GraphQLInt, GraphQLString, GraphQLNonNull } = require("graphql");

const { DisqualifiedStudent, User, Exam } = require("../models");
const DisqualifiedStudentType = require("../types/DisqualifiedStudentType");
const DisqualifyStudentResponseType = require("../types/DisqualifyStudentResponseType");
const DisqualifyStudentInputType = require("../types/DisqualifyStudentInputType");

const DisqualifyStudent = {
  type: DisqualifyStudentResponseType,
  args: {
    input: { type: new GraphQLNonNull(DisqualifyStudentInputType) },
  },
  async resolve(_, { input }) {
    const { studentId, examId, reason } = input;

    try {
      // Check if student exists
      const student = await User.findByPk(studentId);
      if (!student) {
        return { success: false, message: "Student not found", data: null };
      }

      // Check if exam exists when provided
      const exam = await Exam.findByPk(examId);
      if (!exam) {
        return { success: false, message: "Exam not found", data: null };
      }

      // Check if student is already disqualified for this exam
      const existingDisqualification = await DisqualifiedStudent.findOne({
        where: { studentId, examId }
      });

      if (existingDisqualification) {
        return { success: false, message: "Student is already disqualified", data: existingDisqualification };
      }

      // Create disqualification record
      const disqualifiedStudent = await DisqualifiedStudent.create({
        studentId,
        examId,
        reason,
        isDisqualified: true,
        disqualifiedAt: new Date(),
      });

      // Return the created record with student association
      const created = await DisqualifiedStudent.findByPk(disqualifiedStudent.id, {
        include: [
          {
            model: User,
            as: "student",
          },
        ],
      });
      return { success: true, message: "Student disqualified successfully", data: created };
    } catch (error) {
      return { success: false, message: `Failed to disqualify student: ${error.message}` , data: null };
    }
  },
};

// Alternative mutation with direct parameters (simpler approach)
const DisqualifyStudentDirect = {
  type: DisqualifyStudentResponseType,
  args: {
    studentId: { type: new GraphQLNonNull(GraphQLInt) },
    examId: { type: new GraphQLNonNull(GraphQLInt) },
    reason: { type: new GraphQLNonNull(GraphQLString) },
  },
  async resolve(_, { studentId, examId, reason }) {
    try {
      // Check if student exists
      const student = await User.findByPk(studentId);
      if (!student) {
        return { success: false, message: "Student not found", data: null };
      }

      // Check if exam exists
      const exam = await Exam.findByPk(examId);
      if (!exam) {
        return { success: false, message: "Exam not found", data: null };
      }

      // Check if student is already disqualified for this exam
      const existingDisqualification = await DisqualifiedStudent.findOne({
        where: { studentId, examId }
      });

      if (existingDisqualification) {
        return { success: false, message: "Student is already disqualified", data: existingDisqualification };
      }

      // Create disqualification record
      const disqualifiedStudent = await DisqualifiedStudent.create({
        studentId,
        examId,
        reason,
        isDisqualified: true,
        disqualifiedAt: new Date(),
      });

      // Return the created record with student association
      const created = await DisqualifiedStudent.findByPk(disqualifiedStudent.id, {
        include: [
          {
            model: User,
            as: "student",
          },
        ],
      });
      return { success: true, message: "Student disqualified successfully", data: created };
    } catch (error) {
      return { success: false, message: `Failed to disqualify student: ${error.message}`, data: null };
    }
  },
};

module.exports = { 
  DisqualifyStudent,
  DisqualifyStudentDirect
};