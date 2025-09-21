const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Exam extends Model {
    static associate(models) {
      Exam.belongsTo(models.ExamPackage, {
        foreignKey: "packageId",
        as: "package",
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
    duration: { type: DataTypes.INTEGER, defaultValue: 30 }, // minutes
    totalMarks: { type: DataTypes.INTEGER, defaultValue: 0 },
    published: { type: DataTypes.BOOLEAN, defaultValue: false }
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
