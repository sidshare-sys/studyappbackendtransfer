"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("referrals", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      code: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true,
      },
      ref_userid:{
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0, 
      },
      discount_type: {
        type: Sequelize.ENUM("partial", "full"),
        allowNull: false,
        defaultValue: "partial",
      },
      discount_value: {
        type: Sequelize.DECIMAL(5, 2),
        defaultValue: 0.0,
      },
       isActive: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true, 
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("referrals");
  },
};
