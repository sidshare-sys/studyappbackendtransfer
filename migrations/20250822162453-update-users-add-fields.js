"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. Rename column firstName → fullname
    await queryInterface.renameColumn("users", "firstName", "fullname");

    // 2. Add new columns
   await queryInterface.addColumn("users", "dob", {
  type: Sequelize.DATEONLY,
  allowNull: false,
  defaultValue: "2000-01-01", 
  after: "password",
});

await queryInterface.addColumn("users", "gender", {
  type: Sequelize.ENUM("male", "female", "other"),
  allowNull: false,
  defaultValue: "other",  
  after: "dob",
});

await queryInterface.addColumn("users", "class", {
  type: Sequelize.STRING,
  allowNull: false,
  defaultValue: "general",  
  after: "gender",
});

  },

  async down(queryInterface, Sequelize) {
    // rollback: remove newly added columns
    await queryInterface.removeColumn("users", "dob");
    await queryInterface.removeColumn("users", "gender");
    await queryInterface.removeColumn("users", "class");

    // rollback rename: fullname → firstName
    await queryInterface.renameColumn("users", "fullname", "firstName");
  },
};
