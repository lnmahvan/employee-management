import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Pool } from 'pg';
import { randomUUID } from 'crypto';

import { DATABASE_POOL } from '../database/database.module.js';
import { CreateEmployeeDto } from './dto/create-employee.dto.js';
import { UpdateEmployeeDto } from './dto/update-employee.dto.js';

@Injectable()
export class EmployeesService {
  constructor(
    @Inject(DATABASE_POOL)
    private readonly db: Pool,
  ) {}

  private readonly returningFields = `
    id AS "rowId",
    employee_code AS "employeeCode",
    name,
    email,
    phone,
    gender,
    birth_date AS "birthDate",
    department_id AS "departmentId",
    position,
    role,
    manager_id AS "managerId",
    join_date AS "joinDate",
    status,
    address,
    avatar_name AS "avatarName",
    created_at AS "createdAt",
    updated_at AS "updatedAt"
  `;

  private handleDatabaseError(error: any): never {
    if (error.code === '23505') {
      throw new ConflictException('Email hoặc mã nhân viên đã tồn tại');
    }

    if (error.code === '23503') {
      throw new BadRequestException('Phòng ban hoặc quản lý không tồn tại');
    }

    if (error.code === '23502') {
      throw new BadRequestException('Thiếu trường dữ liệu bắt buộc');
    }

    throw error;
  }

  async findOne(id: string) {
    const result = await this.db.query(
      `SELECT ${this.returningFields}
       FROM employees
       WHERE id = $1`,
      [id],
    );

    if (result.rowCount === 0) {
      throw new NotFoundException('Không tìm thấy nhân viên');
    }

    return result.rows[0];
  }
  async findAll() {
    const result = await this.db.query(`
    SELECT
      id AS "rowId",
      employee_code AS "employeeCode",
      name,
      email,
      phone,
      gender,
      birth_date AS "birthDate",
      department_id AS "departmentId",
      position,
      role,
      manager_id AS "managerId",
      join_date AS "joinDate",
      status,
      address,
      avatar_name AS "avatarName",
      created_at AS "createdAt",
      updated_at AS "updatedAt"
    FROM employees
    ORDER BY created_at DESC
  `);

    return result.rows;
  }
  async create(dto: CreateEmployeeDto) {
    const id = `emp-${randomUUID()}`;

    try {
      const result = await this.db.query(
        `INSERT INTO employees (
          id, employee_code, name, email, phone,
          gender, birth_date, department_id, position,
          role, manager_id, join_date, status,
          address, avatar_name
        )
        VALUES (
          $1, $2, $3, $4, $5,
          $6, $7, $8, $9,
          $10, $11, $12, $13,
          $14, $15
        )
        RETURNING ${this.returningFields}`,
        [
          id,
          dto.employeeCode ?? null,
          dto.name,
          dto.email,
          dto.phone,
          dto.gender ?? null,
          dto.birthDate ?? null,
          dto.departmentId,
          dto.position ?? null,
          dto.role?.trim() || null,
          dto.managerId ?? null,
          dto.joinDate,
          dto.status ?? 'ACTIVE',
          dto.address,
          dto.avatarName ?? null,
        ],
      );

      return result.rows[0];
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }
  async remove(id: string) {
    try {
      const result = await this.db.query(
        `DELETE FROM employees
       WHERE id = $1
       RETURNING id AS "rowId",
                 employee_code AS "employeeCode",
                 name`,
        [id],
      );

      if (result.rowCount === 0) {
        throw new NotFoundException(`Không tìm thấy nhân viên có ID: ${id}`);
      }

      return {
        message: 'Xóa nhân viên thành công',
        employee: result.rows[0],
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      throw error;
    }
  }
  async update(id: string, dto: UpdateEmployeeDto) {
    const columnMap: Record<string, string> = {
      employeeCode: 'employee_code',
      name: 'name',
      email: 'email',
      phone: 'phone',
      gender: 'gender',
      birthDate: 'birth_date',
      departmentId: 'department_id',
      position: 'position',
      role: 'role',
      managerId: 'manager_id',
      joinDate: 'join_date',
      status: 'status',
      address: 'address',
      avatarName: 'avatar_name',
    };

    const entries = Object.entries(dto).filter(
      ([key, value]) =>
        Object.prototype.hasOwnProperty.call(columnMap, key) &&
        value !== undefined,
    );

    if (entries.length === 0) {
      throw new BadRequestException(
        'Vui lòng cung cấp ít nhất một trường cần cập nhật',
      );
    }

    const values: any[] = [id];

    const setClauses = entries.map(([key, value], index) => {
      values.push(value);

      return `${columnMap[key]} = $${index + 2}`;
    });

    setClauses.push('updated_at = NOW()');

    try {
      const result = await this.db.query(
        `UPDATE employees
         SET ${setClauses.join(', ')}
         WHERE id = $1
         RETURNING ${this.returningFields}`,
        values,
      );

      if (result.rowCount === 0) {
        throw new NotFoundException('Không tìm thấy nhân viên');
      }

      return result.rows[0];
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      this.handleDatabaseError(error);
    }
  }
}
