'use strict';

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    await queryInterface.bulkInsert(
      'employee_attachments',
      [
        {
          id: 'ATT-001',
          employee_id: 'EMP-002',
          file_name: 'cv_nguyen_van_manh.pdf',
          created_at: now,
          updated_at: now,
        },
        {
          id: 'ATT-002',
          employee_id: 'EMP-001',
          file_name: 'contract_khoa.pdf',
          created_at: now,
          updated_at: now,
        },
      ],
      { ignoreDuplicates: true }
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('employee_attachments', { id: ['ATT-001', 'ATT-002'] }, {});
  },
};