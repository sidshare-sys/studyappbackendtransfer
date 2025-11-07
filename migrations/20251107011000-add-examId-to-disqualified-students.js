'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Add examId column referencing exams
    await queryInterface.addColumn('disqualified_students', 'examId', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'exams',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    });

    // Helpful index for lookups by student and exam
    await queryInterface.addIndex('disqualified_students', ['studentId', 'examId']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeIndex('disqualified_students', ['studentId', 'examId']);
    await queryInterface.removeColumn('disqualified_students', 'examId');
  }
};