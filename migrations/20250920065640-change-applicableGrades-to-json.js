"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn("ExamPackages", "applicableGrades", {
      type: Sequelize.JSON, // if PostgreSQL: Sequelize.ARRAY(Sequelize.INTEGER)
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.changeColumn("ExamPackages", "applicableGrades", {
      type: Sequelize.INTEGER, // revert back
      allowNull: true,
    });
  },
};
