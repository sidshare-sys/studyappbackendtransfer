'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add column if not exists (optional safety)
    const tableInfo = await queryInterface.describeTable('questions');
    if (!tableInfo.questionIndex) {
      await queryInterface.addColumn('questions', 'questionIndex', {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1,
        comment: 'Sequential order of question (1-60)',
      });
    }

    // Create unique index safely (skip if already exists)
    try {
      await queryInterface.addIndex('questions', ['examId', 'questionIndex'], {
        unique: true,
        name: 'exam_question_index_unique',
      });
    } catch (error) {
      console.log('Index exam_question_index_unique already exists, skipping...');
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Safe remove index (skip if not found)
    try {
      await queryInterface.removeIndex('questions', 'exam_question_index_unique');
    } catch (error) {
      console.log('Index exam_question_index_unique not found, skipping...');
    }

    // Safe remove column (skip if not found)
    const tableInfo = await queryInterface.describeTable('questions');
    if (tableInfo.questionIndex) {
      await queryInterface.removeColumn('questions', 'questionIndex');
    }
  },
};
