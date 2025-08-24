"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. Rename column firstName → fullname
    await queryInterface.renameColumn("Users", "firstName", "fullname");

    // 2. Add new columns
   await queryInterface.addColumn("Users", "dob", {
  type: Sequelize.DATEONLY,
  allowNull: false,
  defaultValue: "2000-01-01", 
  after: "password",
});

await queryInterface.addColumn("Users", "gender", {
  type: Sequelize.ENUM("male", "female", "other"),
  allowNull: false,
  defaultValue: "other",  
  after: "dob",
});

await queryInterface.addColumn("Users", "class", {
  type: Sequelize.STRING,
  allowNull: false,
  defaultValue: "general",  
  after: "gender",
});

  },

  async down(queryInterface, Sequelize) {
    // rollback: remove newly added columns
    await queryInterface.removeColumn("Users", "dob");
    await queryInterface.removeColumn("Users", "gender");
    await queryInterface.removeColumn("Users", "class");

    // rollback rename: fullname → firstName
    await queryInterface.renameColumn("Users", "fullname", "firstName");
  },
};
