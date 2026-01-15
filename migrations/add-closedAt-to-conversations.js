'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('conversations', 'closedAt', {
      type: Sequelize.DATE,
      allowNull: true,
      comment: 'Timestamp when the conversation was closed (for auto-deletion after 24 hours)',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('conversations', 'closedAt');
  },
};