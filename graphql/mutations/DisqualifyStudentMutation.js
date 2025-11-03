const { GraphQLInt, GraphQLString, GraphQLNonNull } = require("graphql");

const { DisqualifiedStudent, User } = require("../models");
const DisqualifiedStudentType = require("../types/DisqualifiedStudentType");
const DisqualifyStudentInputType = require("../types/DisqualifyStudentInputType");

const DisqualifyStudent = {
  type: DisqualifiedStudentType,
  args: {
    input: { type: new GraphQLNonNull(DisqualifyStudentInputType) },
  },
  async resolve(_, { input }) {
    const { studentId, reason } = input;

    try {
      // Check if student exists
      const student = await User.findByPk(studentId);
      if (!student) {
        throw new Error("Student not found");
      }

      // Check if student is already disqualified
      const existingDisqualification = await DisqualifiedStudent.findOne({
        where: { studentId }
      });

      if (existingDisqualification) {
        throw new Error("Student is already disqualified");
      }

      // Create disqualification record
      const disqualifiedStudent = await DisqualifiedStudent.create({
        studentId,
        reason,
        isDisqualified: true,
        disqualifiedAt: new Date(),
      });

      // Return the created record with student association
      return await DisqualifiedStudent.findByPk(disqualifiedStudent.id, {
        include: [
          {
            model: User,
            as: "student",
          },
        ],
      });
    } catch (error) {
      throw new Error(`Failed to disqualify student: ${error.message}`);
    }
  },
};

// Alternative mutation with direct parameters (simpler approach)
const DisqualifyStudentDirect = {
  type: DisqualifiedStudentType,
  args: {
    studentId: { type: new GraphQLNonNull(GraphQLInt) },
    reason: { type: new GraphQLNonNull(GraphQLString) },
  },
  async resolve(_, { studentId, reason }) {
    try {
      // Check if student exists
      const student = await User.findByPk(studentId);
      if (!student) {
        throw new Error("Student not found");
      }

      // Check if student is already disqualified
      const existingDisqualification = await DisqualifiedStudent.findOne({
        where: { studentId }
      });

      if (existingDisqualification) {
        throw new Error("Student is already disqualified");
      }

      // Create disqualification record
      const disqualifiedStudent = await DisqualifiedStudent.create({
        studentId,
        reason,
        isDisqualified: true,
        disqualifiedAt: new Date(),
      });

      // Return the created record with student association
      return await DisqualifiedStudent.findByPk(disqualifiedStudent.id, {
        include: [
          {
            model: User,
            as: "student",
          },
        ],
      });
    } catch (error) {
      throw new Error(`Failed to disqualify student: ${error.message}`);
    }
  },
};

module.exports = { 
  DisqualifyStudent,
  DisqualifyStudentDirect
};