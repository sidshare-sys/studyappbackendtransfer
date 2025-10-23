'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Remove the old unique index
    await queryInterface.removeIndex('questions', 'exam_question_index_unique');
    
    // Rename the column
    await queryInterface.renameColumn('questions', 'questionIndex', 'questionNumber');
    
    // Create new unique index with the new column name
    await queryInterface.addIndex('questions', ['examId', 'questionNumber'], {
      unique: true,
      name: 'exam_question_number_unique'
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Remove the new unique index
    await queryInterface.removeIndex('questions', 'exam_question_number_unique');
    
    // Rename the column back
    await queryInterface.renameColumn('questions', 'questionNumber', 'questionIndex');
    
    // Create the old unique index
    await queryInterface.addIndex('questions', ['examId', 'questionIndex'], {
      unique: true,
      name: 'exam_question_index_unique'
    });
  }
};