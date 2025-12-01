'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('users', 'receiptNumber', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    // Optional unique index for faster lookup and uniqueness enforcement
    await queryInterface.addIndex('users', ['receiptNumber'], {
      name: 'users_receipt_number_unique',
      unique: true
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeIndex('users', 'users_receipt_number_unique');
    await queryInterface.removeColumn('users', 'receiptNumber');
  }
};
