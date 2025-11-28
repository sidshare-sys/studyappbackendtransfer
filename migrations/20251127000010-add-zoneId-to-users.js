'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('users', 'zoneId', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'zones', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    });
    await queryInterface.addIndex('users', ['zoneId']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeIndex('users', ['zoneId']);
    await queryInterface.removeColumn('users', 'zoneId');
  }
};
