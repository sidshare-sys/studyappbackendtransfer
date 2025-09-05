"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("ExamPackageCountries", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      examPackageId: { type: Sequelize.INTEGER, allowNull: false },
      countryId: { type: Sequelize.INTEGER, allowNull: false },
      price: { type: Sequelize.FLOAT, allowNull: true },
      startDateTime: { type: Sequelize.DATE, allowNull: true },
      endDateTime: { type: Sequelize.DATE, allowNull: true },
      validity: { type: Sequelize.INTEGER, allowNull: true },
      isActive: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });
    await queryInterface.addConstraint("ExamPackageCountries", {
      fields: ["examPackageId", "countryId"],
      type: "unique",
      name: "unique_exam_package_country",
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable("ExamPackageCountries");
  },
};
