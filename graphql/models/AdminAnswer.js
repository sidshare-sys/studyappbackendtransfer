const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class AdminAnswer extends Model {
    static associate(models) {
      AdminAnswer.belongsTo(models.AdminExam, {
        foreignKey: "adminExamId",
        as: "adminExam",
      });

      AdminAnswer.belongsTo(models.Question, {
        foreignKey: "questionId",
        as: "question",
      });
    }
  }

  AdminAnswer.init(
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      adminExamId: { type: DataTypes.INTEGER, allowNull: false },
      questionId: { type: DataTypes.INTEGER, allowNull: false },
      answer: { type: DataTypes.JSON, allowNull: true },
      isCorrect: { type: DataTypes.BOOLEAN, allowNull: true },
      marksAwarded: { type: DataTypes.FLOAT, defaultValue: 0 },
    },
    {
      sequelize,
      modelName: "AdminAnswer",
      tableName: "adminanswers",
      timestamps: true,
    }
  );

  return AdminAnswer;
};