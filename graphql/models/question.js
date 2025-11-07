const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Question extends Model {
    static associate(models) {
       Question.belongsTo(models.Exam, {
        foreignKey: "examId",
        as: "exam",
      });

      // A question can have many student answers
      Question.hasMany(models.StudentAnswer, {
        foreignKey: "questionId",
        as: "studentAnswers",
        onDelete: "CASCADE",
      });
    }
  }

  Question.init(
    {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    examId: { type: DataTypes.INTEGER, allowNull: false },
    questionNumber: { 
        type: DataTypes.INTEGER, 
        allowNull: false,
        comment: 'Sequential number of question (1,2,3...)' 
      },
    questionText: { type: DataTypes.TEXT('long'), allowNull: false },
    questionType: { type: DataTypes.ENUM('MCQ','FILL_BLANK'), allowNull: false },
    options: { type: DataTypes.JSON, allowNull: true }, // for MCQ: [{id:'A',text:'...'}, ...]
    correctAnswer: { type: DataTypes.JSON, allowNull: false }, // MCQ: optionId or array for multi, FILL_BLANK: array of acceptable answers or regex
    marks: { type: DataTypes.FLOAT, defaultValue: 1 }
    },
    {
      sequelize,
      modelName: "Question",
      tableName: "questions",
      timestamps: true,
    }
  );

  return Question;
};
