'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('schools', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      zoneId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'zones', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      name: { type: Sequelize.STRING, allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: true },
      isActive: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updatedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') }
    });
    await queryInterface.addIndex('schools', ['zoneId']);
    await queryInterface.addIndex('schools', ['name']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('schools');
  }
};
