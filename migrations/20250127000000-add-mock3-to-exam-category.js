'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Add mock3 to the examCategory ENUM for MySQL
    await queryInterface.sequelize.query(`
      ALTER TABLE exams MODIFY COLUMN examCategory ENUM('mock', 'mock2', 'mock3', 'round-1', 'round-2') NOT NULL;
    `);
  },

  async down(queryInterface, Sequelize) {
    // Rollback to original ENUM values
    await queryInterface.sequelize.query(`
      ALTER TABLE exams MODIFY COLUMN examCategory ENUM('mock', 'mock2', 'round-1', 'round-2') NOT NULL;
    `);
  }
};