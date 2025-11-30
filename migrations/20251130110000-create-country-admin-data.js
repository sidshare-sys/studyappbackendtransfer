'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('country_admin_data', {
      countryId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        primaryKey: true,
        references: { model: 'Countries', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      blLabel: { type: Sequelize.STRING, allowNull: true },
      blValue: { type: Sequelize.STRING, allowNull: true },
      tinLabel: { type: Sequelize.STRING, allowNull: true },
      tinValue: { type: Sequelize.STRING, allowNull: true },
      businessIdLabel: { type: Sequelize.STRING, allowNull: true },
      businessIdValue: { type: Sequelize.STRING, allowNull: true },
      createdAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') },
      updatedAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.fn('NOW') }
    });

    await queryInterface.addIndex('country_admin_data', ['countryId']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('country_admin_data');
  }
};

