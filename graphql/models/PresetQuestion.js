const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PresetQuestion = sequelize.define('PresetQuestion', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    questionText: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'The user-facing question (e.g., "How do I take a test?")',
    },
    answerText: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'The pre-written answer/response',
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: 'Category for filtering (e.g., "Exams", "Payment", "Account")',
    },
    position: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: 'Order in which to display the preset question',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      comment: 'To toggle visibility by the Admin',
    },
  }, {
    tableName: 'preset_questions',
    timestamps: true,
    indexes: [
      {
        fields: ['category'],
      },
      {
        fields: ['position'],
      },
      {
        fields: ['isActive'],
      },
    ],
  });

  return PresetQuestion;
};