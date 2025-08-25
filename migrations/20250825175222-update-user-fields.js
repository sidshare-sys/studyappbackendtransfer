'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn('Users', 'class', {
      type: Sequelize.INTEGER,
      allowNull: false,
    });

    await queryInterface.addColumn('Users', 'otp', {
      type: Sequelize.STRING,
      allowNull: true,
      after: "class",
    });

    await queryInterface.addColumn('Users', 'isVerified', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      after: "otp",
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.changeColumn('Users', 'class', {
      type: Sequelize.STRING,
      allowNull: false,
    });

    await queryInterface.removeColumn('Users', 'otp');
    await queryInterface.removeColumn('Users', 'isVerified');
  },
};
