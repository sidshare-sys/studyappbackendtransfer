const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class CaseStudyParagraph extends Model {
    static associate(models) {
      CaseStudyParagraph.belongsTo(models.Exam, {
        foreignKey: "examId",
        as: "exam",
      });
    }
  }

  CaseStudyParagraph.init(
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      examId: { type: DataTypes.INTEGER, allowNull: false },
      paragraphNumber: { type: DataTypes.INTEGER, allowNull: false },
      title: { type: DataTypes.STRING, allowNull: true },
      content: { type: DataTypes.TEXT('long'), allowNull: false },
      rangeStart: { type: DataTypes.INTEGER, allowNull: false },
      rangeEnd: { type: DataTypes.INTEGER, allowNull: false },
    },
    {
      sequelize,
      modelName: "CaseStudyParagraph",
      tableName: "case_study_paragraphs",
      timestamps: true,
    }
  );

  return CaseStudyParagraph;
};