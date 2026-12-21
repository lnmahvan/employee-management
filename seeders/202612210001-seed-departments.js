'use strict';

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    await queryInterface.bulkInsert(
      'departments',
      [
        { id: 'DEPT-ENG01', code: 'ENG', name: 'Engineering', created_at: now, updated_at: now },
        { id: 'DEPT-HR01', code: 'HR', name: 'Human Resources', created_at: now, updated_at: now },
        { id: 'DEPT-PROD01', code: 'PROD', name: 'Product', created_at: now, updated_at: now },
      ],
      { ignoreDuplicates: true }
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete(
      'departments',
      { id: ['DEPT-ENG01', 'DEPT-HR01', 'DEPT-PROD01'] },
      {}
    );
  },
};