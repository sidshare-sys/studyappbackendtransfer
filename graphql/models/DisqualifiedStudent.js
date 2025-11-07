const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class DisqualifiedStudent extends Model {
    static associate(models) {
      // DisqualifiedStudent belongs to a User (student)
      DisqualifiedStudent.belongsTo(models.User, {
        foreignKey: "studentId",
        as: "student",
      });

      // DisqualifiedStudent belongs to an Exam
      DisqualifiedStudent.belongsTo(models.Exam, {
        foreignKey: "examId",
        as: "exam",
      });
    }
  }

  DisqualifiedStudent.init(
    {
      id: { 
        type: DataTypes.INTEGER, 
        primaryKey: true, 
        autoIncrement: true 
      },
      studentId: { 
        type: DataTypes.INTEGER, 
        allowNull: false 
      },
      examId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      reason: { 
        type: DataTypes.TEXT, 
        allowNull: false 
      },
      isDisqualified: { 
        type: DataTypes.BOOLEAN, 
        defaultValue: true,
        allowNull: false 
      },
      disqualifiedAt: { 
        type: DataTypes.DATE, 
        allowNull: false,
        defaultValue: DataTypes.NOW 
      }
    },
    {
      sequelize,
      modelName: "DisqualifiedStudent",
      tableName: "disqualified_students",
      timestamps: true,
    }
  );

  return DisqualifiedStudent;
};