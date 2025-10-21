'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Admins', 'role', {
      type: Sequelize.ENUM('superadmin', 'admin'),
      allowNull: false,
      defaultValue: 'admin'
    });

    await queryInterface.addColumn('Admins', 'privileges', {
      type: Sequelize.JSON,
      allowNull: true,
      defaultValue: []
    });

    // Update existing admins to have default privileges
    await queryInterface.sequelize.query(`
      UPDATE Admins SET privileges = '["manage_users", "view_analytics"]'
      WHERE privileges IS NULL OR JSON_LENGTH(privileges) = 0
    `);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Admins', 'role');
    await queryInterface.removeColumn('Admins', 'privileges');
  }
};