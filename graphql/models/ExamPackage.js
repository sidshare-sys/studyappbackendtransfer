const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class ExamPackage extends Model {
    static associate(models) {
      ExamPackage.hasMany(models.ExamPackageCountry, {
        foreignKey: "examPackageId",
        as: "countries",
        onDelete: "CASCADE",
      });
    }
  }

  ExamPackage.init(
    {
      name: { type: DataTypes.STRING, allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: true },
      applicableGrades: { type: DataTypes.JSON, allowNull: true }, // [ "Grade 1", "Grade 2" ]
      subjects: { type: DataTypes.JSON, allowNull: true }, // [ "Math", "Science" ]
      examType: { type: DataTypes.STRING, allowNull: false },
      questionTypes: { type: DataTypes.JSON, allowNull: true }, // [ "MCQ", "True/False" ]
      totalQuestions: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      duration: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 }, // in minutes
      markingScheme: { type: DataTypes.JSON, allowNull: true }, // { perQuestion: 1, negative: true }
      languageOptions: { type: DataTypes.JSON, allowNull: true }, // [ "English", "Hindi" ]
    },
    {
      sequelize,
      modelName: "ExamPackage",
      tableName: "ExamPackages",
      timestamps: true,
    }
  );

  return ExamPackage;
};
