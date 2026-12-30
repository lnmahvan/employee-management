import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EmployeesModule } from './employees/employees.module.js';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), EmployeesModule],
})
export class AppModule {}
