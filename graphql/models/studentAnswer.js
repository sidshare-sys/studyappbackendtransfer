const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class StudentAnswer extends Model {
    static associate(models) {
        // Answer belongs to StudentExam
      StudentAnswer.belongsTo(models.StudentExam, {
        foreignKey: "studentExamId",
        as: "studentExam",
      });

      // Answer belongs to Question
      StudentAnswer.belongsTo(models.Question, {
        foreignKey: "questionId",
        as: "question",
      });
    }
  }

  StudentAnswer.init(
    {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    studentExamId: { type: DataTypes.INTEGER, allowNull: false },
    questionId: { type: DataTypes.INTEGER, allowNull: false },
    answer: { type: DataTypes.JSON, allowNull: true }, 
    isCorrect: { type: DataTypes.BOOLEAN, allowNull: true },
    marksAwarded: { type: DataTypes.FLOAT, defaultValue: 0 }
    },
    {
      sequelize,
      modelName: "StudentAnswer",
      tableName: "studentanswers",
      timestamps: true,
    }
  );

  return StudentAnswer;
};
