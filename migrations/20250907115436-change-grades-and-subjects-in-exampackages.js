"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn("ExamPackages", "applicableGrades", {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    await queryInterface.changeColumn("ExamPackages", "subjects", {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.changeColumn("ExamPackages", "applicableGrades", {
      type: Sequelize.JSON,
      allowNull: true,
    });

    await queryInterface.changeColumn("ExamPackages", "subjects", {
      type: Sequelize.JSON,
      allowNull: true,
    });
  },
};
