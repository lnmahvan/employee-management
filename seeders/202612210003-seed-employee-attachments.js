
'use strict';

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    await queryInterface.bulkInsert(
      'employee_attachments',
      [
        {
          id: 'ATT-001',
          employee_id: 'EMP-001',
          file_name: 'cv_nguyen_van_manh.pdf',
          created_at: now,
          updated_at: now,
        },
        {
          id: 'ATT-002',
          employee_id: 'EMP-002',
          file_name: 'cv_le_thi_hoa.pdf',
          created_at: now,
          updated_at: now,
        },
        {
          id: 'ATT-003',
          employee_id: 'EMP-003',
          file_name: 'cv_tran_quang_huy.pdf',
          created_at: now,
          updated_at: now,
        },
        {
          id: 'ATT-004',
          employee_id: 'EMP-004',
          file_name: 'cv_pham_minh_tuan.pdf',
          created_at: now,
          updated_at: now,
        },
        {
          id: 'ATT-005',
          employee_id: 'EMP-005',
          file_name: 'cv_nguyen_thi_mai.pdf',
          created_at: now,
          updated_at: now,
        },
        {
          id: 'ATT-006',
          employee_id: 'EMP-006',
          file_name: 'cv_do_thi_lan.pdf',
          created_at: now,
          updated_at: now,
        },
        {
          id: 'ATT-007',
          employee_id: 'EMP-007',
          file_name: 'cv_hoang_duc_long.pdf',
          created_at: now,
          updated_at: now,
        },
        {
          id: 'ATT-008',
          employee_id: 'EMP-008',
          file_name: 'cv_vu_thi_ngoc.pdf',
          created_at: now,
          updated_at: now,
        },
        {
          id: 'ATT-009',
          employee_id: 'EMP-009',
          file_name: 'cv_bui_thanh_nam.pdf',
          created_at: now,
          updated_at: now,
        },
        {
          id: 'ATT-010',
          employee_id: 'EMP-010',
          file_name: 'cv_nguyen_tuan_anh.pdf',
          created_at: now,
          updated_at: now,
        },
        {
          id: 'ATT-011',
          employee_id: 'EMP-011',
          file_name: 'cv_tran_thi_huong.pdf',
          created_at: now,
          updated_at: now,
        },
        {
          id: 'ATT-012',
          employee_id: 'EMP-012',
          file_name: 'cv_le_hoang_phuc.pdf',
          created_at: now,
          updated_at: now,
        },
        {
          id: 'ATT-013',
          employee_id: 'EMP-013',
          file_name: 'cv_pham_thi_thao.pdf',
          created_at: now,
          updated_at: now,
        },
        {
          id: 'ATT-014',
          employee_id: 'EMP-014',
          file_name: 'cv_dang_minh_chau.pdf',
          created_at: now,
          updated_at: now,
        },
        {
          id: 'ATT-015',
          employee_id: 'EMP-015',
          file_name: 'cv_nguyen_duc_thinh.pdf',
          created_at: now,
          updated_at: now,
        },
        {
          id: 'ATT-016',
          employee_id: 'EMP-016',
          file_name: 'cv_hoang_thu_trang.pdf',
          created_at: now,
          updated_at: now,
        },
        {
          id: 'ATT-017',
          employee_id: 'EMP-017',
          file_name: 'cv_tran_manh_cuong.pdf',
          created_at: now,
          updated_at: now,
        },
        {
          id: 'ATT-018',
          employee_id: 'EMP-018',
          file_name: 'cv_do_ngoc_anh.pdf',
          created_at: now,
          updated_at: now,
        },
        {
          id: 'ATT-019',
          employee_id: 'EMP-019',
          file_name: 'cv_vu_quoc_bao.pdf',
          created_at: now,
          updated_at: now,
        },
        {
          id: 'ATT-020',
          employee_id: 'EMP-020',
          file_name: 'cv_nguyen_thi_bich.pdf',
          created_at: now,
          updated_at: now,
        },
      ],
      { ignoreDuplicates: true }
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete(
      'employee_attachments',
      {
        id: Array.from({ length: 20 }, (_, i) =>
          `ATT-${String(i + 1).padStart(3, '0')}`
        ),
      },
      {}
    );
  },
};
