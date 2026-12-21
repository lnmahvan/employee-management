'use strict';

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    await queryInterface.bulkInsert(
      'employees',
      [
        {
          id: 'EMP-001',
          employee_code: 'EMP001',
          name: 'Tran Minh Khoa',
          email: 'khoa.tran@example.com',
          phone: '0901000001',
          gender: 'MALE',
          birth_date: '1995-04-12',
          department_id: 'DEPT-ENG01',
          position: 'Tech Lead',
          role: 'MANAGER',
          manager_id: null,
          join_date: '2023-03-01',
          status: 'ACTIVE',
          address: 'Cau Giay, Ha Noi',
          avatar_name: 'khoa.png',
          created_at: now,
          updated_at: now,
        },
        {
          id: 'EMP-002',
          employee_code: 'EMP002',
          name: 'Nguyen Van Manh',
          email: 'manh.nguyen@example.com',
          phone: '0901000002',
          gender: 'MALE',
          birth_date: '2003-08-20',
          department_id: 'DEPT-ENG01',
          position: 'Frontend Engineer',
          role: 'INTERN',
          manager_id: 'EMP-001',
          join_date: '2026-12-01',
          status: 'ACTIVE',
          address: 'Duong Noi, Ha Noi',
          avatar_name: 'manh.png',
          created_at: now,
          updated_at: now,
        },
        {
          id: 'EMP-003',
          employee_code: 'EMP003',
          name: 'Le Thi Hoa',
          email: 'hoa.le@example.com',
          phone: '0901000003',
          gender: 'FEMALE',
          birth_date: '1998-11-05',
          department_id: 'DEPT-HR01',
          position: 'HR Specialist',
          role: 'STAFF',
          manager_id: null,
          join_date: '2024-06-15',
          status: 'ACTIVE',
          address: 'Dong Da, Ha Noi',
          avatar_name: null,
          created_at: now,
          updated_at: now,
        },
        {
          id: 'EMP-004',
          employee_code: 'EMP004',
          name: 'Pham Quoc Anh',
          email: 'anh.pham@example.com',
          phone: '0901000004',
          gender: 'MALE',
          birth_date: '1997-01-22',
          department_id: 'DEPT-PROD01',
          position: 'Product Manager',
          role: 'LEAD',
          manager_id: null,
          join_date: '2024-09-10',
          status: 'ON_LEAVE',
          address: 'Thanh Xuan, Ha Noi',
          avatar_name: null,
          created_at: now,
          updated_at: now,
        },
      ],
      { ignoreDuplicates: true }
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete(
      'employees',
      { id: ['EMP-001', 'EMP-002', 'EMP-003', 'EMP-004'] },
      {}
    );
  },
};