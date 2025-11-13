const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class StudentExam extends Model {
    static associate(models) {
      // StudentExam belongs to an exam
      StudentExam.belongsTo(models.Exam, {
        foreignKey: "examId",
        as: "exam",
      });

      // StudentExam has many student answers
      StudentExam.hasMany(models.StudentAnswer, {
        foreignKey: "studentExamId",
        as: "answers",
        onDelete: "CASCADE",
      });

      // StudentExam belongs to a student (assuming User model exists)
      StudentExam.belongsTo(models.User, {
        foreignKey: "studentId",
        as: "student",
      });

      // StudentExam belongs to an admin (for offline exam grading)
      StudentExam.belongsTo(models.Admin, {
        foreignKey: "adminId",
        as: "gradedByAdmin",
      });
    }
  }

  StudentExam.init(
    {
   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    examId: { type: DataTypes.INTEGER, allowNull: false },
    studentId: { type: DataTypes.INTEGER, allowNull: false }, // adapt to your users table FK
    adminId: { type: DataTypes.INTEGER, allowNull: true }, // admin who graded offline exam
    status: { type: DataTypes.ENUM('NOT_STARTED','IN_PROGRESS','COMPLETED'), defaultValue: 'NOT_STARTED' },
    startedAt: { type: DataTypes.DATE, allowNull: true },
    submittedAt: { type: DataTypes.DATE, allowNull: true },
    score: { type: DataTypes.FLOAT, defaultValue: 0 },
    timeTakenSec: { type: DataTypes.INTEGER, allowNull: true }
    },
    {
      sequelize,
      modelName: "StudentExam",
      tableName: "studentexams",
      timestamps: true,
    }
  );

  return StudentExam;
};
