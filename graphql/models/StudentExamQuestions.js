"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class StudentExamQuestions extends Model {
    static associate(models) {
      
    }
  }

  StudentExamQuestions.init(
    {
      studentId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      examId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      questionOrder: {
        type: DataTypes.JSON,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "StudentExamQuestions",
      tableName: "student_exam_questions",
      timestamps: true,
    }
  );

  return StudentExamQuestions;
};
