"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("Countries", "currency", {
      type: Sequelize.JSON,
      allowNull: true,
    });
    await queryInterface.addColumn("Countries", "flag", {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn("Countries", "isoCode", {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn("Countries", "currency");
    await queryInterface.removeColumn("Countries", "flag");
    await queryInterface.removeColumn("Countries", "isoCode");
  },
};
