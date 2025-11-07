const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class AdminExam extends Model {
    static associate(models) {
      AdminExam.belongsTo(models.Exam, {
        foreignKey: "examId",
        as: "exam",
      });

      AdminExam.belongsTo(models.Admin, {
        foreignKey: "adminId",
        as: "admin",
      });

      AdminExam.hasMany(models.AdminAnswer, {
        foreignKey: "adminExamId",
        as: "answers",
        onDelete: "CASCADE",
      });
    }
  }

  AdminExam.init(
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      examId: { type: DataTypes.INTEGER, allowNull: false },
      adminId: { type: DataTypes.INTEGER, allowNull: false },
      status: { type: DataTypes.ENUM('NOT_STARTED','IN_PROGRESS','COMPLETED'), defaultValue: 'NOT_STARTED' },
      startedAt: { type: DataTypes.DATE, allowNull: true },
      submittedAt: { type: DataTypes.DATE, allowNull: true },
      score: { type: DataTypes.FLOAT, defaultValue: 0 },
      timeTakenSec: { type: DataTypes.INTEGER, allowNull: true }
    },
    {
      sequelize,
      modelName: "AdminExam",
      tableName: "adminexams",
      timestamps: true,
    }
  );

  return AdminExam;
};