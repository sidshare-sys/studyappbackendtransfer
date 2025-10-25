'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn('users', 'class', {
      type: Sequelize.INTEGER,
      allowNull: false,
    });

    await queryInterface.addColumn('users', 'otp', {
      type: Sequelize.STRING,
      allowNull: true,
      after: "class",
    });

    await queryInterface.addColumn('users', 'isVerified', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      after: "otp",
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.changeColumn('users', 'class', {
      type: Sequelize.STRING,
      allowNull: false,
    });

    await queryInterface.removeColumn('users', 'otp');
    await queryInterface.removeColumn('users', 'isVerified');
  },
};
