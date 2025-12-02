'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('country_class_levels', {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      countryId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'Countries', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      value: { type: Sequelize.INTEGER, allowNull: false },
      title: { type: Sequelize.STRING, allowNull: false },
      isActive: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      createdAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updatedAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
    });

    await queryInterface.addConstraint('country_class_levels', {
      fields: ['countryId', 'value'],
      type: 'unique',
      name: 'uniq_country_class_value'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('country_class_levels');
  }
};

