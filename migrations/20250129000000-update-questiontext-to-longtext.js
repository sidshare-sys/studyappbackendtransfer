'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Change questionText column from TEXT to LONGTEXT to support larger content
    await queryInterface.changeColumn('questions', 'questionText', {
      type: Sequelize.TEXT('long'),
      allowNull: false,
      comment: 'Question text content - supports large content including images'
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Revert back to TEXT (note: this may cause data loss if content exceeds TEXT limit)
    await queryInterface.changeColumn('questions', 'questionText', {
      type: Sequelize.TEXT,
      allowNull: false
    });
  }
};