'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('studentexams', 'adminId', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'Admins',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
      comment: 'Admin who graded this offline exam'
    });

    // Add index for faster lookups
    await queryInterface.addIndex('studentexams', ['adminId']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeIndex('studentexams', ['adminId']);
    await queryInterface.removeColumn('studentexams', 'adminId');
  }
};
