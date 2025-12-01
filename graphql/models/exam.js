const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Exam extends Model {
    static associate(models) {
      Exam.belongsTo(models.ExamPackage, {
        foreignKey: "packageId",
        as: "package",
      });

      Exam.belongsTo(models.Zone, {
        foreignKey: "zoneId",
        as: "zone",
      });

      // One exam has many questions
      Exam.hasMany(models.Question, {
        foreignKey: "examId",
        as: "questions",
        onDelete: "CASCADE",
      });

      // One exam can be taken by many students
      Exam.hasMany(models.StudentExam, {
        foreignKey: "examId",
        as: "studentExams",
        onDelete: "CASCADE",
      });
    }
  }

  Exam.init(
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      packageId: { type: DataTypes.INTEGER, allowNull: false },
      title: { type: DataTypes.STRING, allowNull: false },
      examType: { type: DataTypes.ENUM('MCQ','FILL_BLANK','MIXED'), defaultValue: 'MIXED' },
      examCategory: { 
        type: DataTypes.ENUM('mock', 'mock2', 'mock3', 'round-1', 'round-2'), 
        allowNull: false 
      },
      classId: { 
        type: DataTypes.INTEGER, 
        allowNull: false,
        comment: 'Class for which this exam is intended'
      },
      duration: { type: DataTypes.INTEGER, defaultValue: 30 }, // minutes
      totalMarks: { type: DataTypes.INTEGER, defaultValue: 0 },
      totalQuestions: { type: DataTypes.INTEGER, defaultValue: 0 },
      published: { type: DataTypes.BOOLEAN, defaultValue: false },
      showAnswerkey: { type: DataTypes.BOOLEAN, defaultValue: false },
      showCertificate: { type: DataTypes.BOOLEAN, defaultValue: false },
      certificateDeclareDate: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: 'Admin-declared certificate date stored as raw string'
      },
      country: { 
        type: DataTypes.STRING, 
        allowNull: true,
        comment: 'Country for which this exam is applicable'
      },
      class: { 
        type: DataTypes.STRING, 
        allowNull: true,
        comment: 'Class/Grade for which this exam is applicable'
      },
      examDate: {
        type: DataTypes.DATEONLY,
        allowNull: true,
        comment: 'Date when the exam is scheduled'
      },
      examTime: {
        //  type: DataTypes.TIME,
        type: DataTypes.STRING(20),
        allowNull: true,
        comment: 'Time when the exam is scheduled (12-hour format with AM/PM)'
      },
      zoneId: { type: DataTypes.INTEGER, allowNull: true },
      zones: {
        type: DataTypes.JSON,
        allowNull: true
      }
    },
    {
      sequelize,
      modelName: "Exam",
      tableName: "exams",
      timestamps: true,
    }
  );

  return Exam;
};
