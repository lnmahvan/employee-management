"use strict";

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    await queryInterface.bulkInsert(
      "departments",
      [
        {
          id: "DEPT-IT01",
          code: "IT",
          name: "Công nghệ thông tin",
          created_at: now,
          updated_at: now,
        },
        {
          id: "DEPT-HR01",
          code: "HR",
          name: "Hành chính nhân sự",
          created_at: now,
          updated_at: now,
        },
        {
          id: "DEPT-ACC01",
          code: "ACC",
          name: "Kế toán",
          created_at: now,
          updated_at: now,
        },
        {
          id: "DEPT-SALES01",
          code: "SALES",
          name: "Kinh doanh",
          created_at: now,
          updated_at: now,
        },
        {
          id: "DEPT-MKT01",
          code: "MKT",
          name: "Marketing",
          created_at: now,
          updated_at: now,
        },
        {
          id: "DEPT-PROD01",
          code: "PROD",
          name: "Sản phẩm",
          created_at: now,
          updated_at: now,
        },
      ],
      { ignoreDuplicates: true },
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete(
      "departments",
      {
        id: [
          "DEPT-IT01",
          "DEPT-HR01",
          "DEPT-ACC01",
          "DEPT-SALES01",
          "DEPT-MKT01",
          "DEPT-PROD01",
        ],
      },
      {},
    );
  },
};
