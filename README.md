## Tạo dự án

```bash
# Kiểm tra môi trường
node -v
npm -v
# Tạo project
npx create-next-app@latest green-garden
# Tổ chức cấu trúc thư mục
mkdir -p src/components/layout
mkdir -p src/components/products
mkdir -p src/components/cart
mkdir -p src/data
mkdir -p src/types
mkdir -p src/contexts
mkdir -p src/lib
# Kiểm tra sau khi sửa
npx tsc --noEmit
npm run build
# Tuần 2 - Thiết kế database & Sequelize
# Chạy ở database
docker compose up -d
docker compose ps

npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all

npm run graphql:dev
# Chạy ở green-garden (Đã thay postgraphile bằng GraphQL xem ở tuần 3)
npx postgraphile \
  -c "postgres://postgres:green_garden_dev@localhost:5432/green_garden" \
  --schema public \
  --watch \
  --enhance-graphiql \
  -p 5000

```

## Chạy dự án

# Tuần 1

```bash
npm run dev
```

# Tuần 2

```bash
open -a Docker
docker compose up -d
docker compose ps

npx sequelize-cli db:migrate:undo:all

npx sequelize-cli db:migrate

npx sequelize-cli db:seed:all
# (Đã thay postgraphile bằng GraphQL xem ở tuần 3)
npx postgraphile \
  -c "postgres://app_user:employee@localhost:5432/employee_db" \
  --schema public \
  --watch \
  --enhance-graphiql \
  -p 5000
```

# Tuần 3 - Nhiệm vụ

1: Tìm hiểu GraphQL và PostGraphile
2: Viết Query và Mutation
3: Tích hợp Frontend với dữ liệu thật
4: Xây dựng NestJS API
5: DTO và Exception Handling

```bash
# Tạo .env
# Tạo compose.yaml
# 1. Khởi chạy
# 1.1 Kiểm tra Docker đã sẵn sàng chưa
docker version
# 1.2. Tải image (nếu chưa có) và bật PostgreSQL chạy ngầm (-d = detached)
docker compose up -d
# 1.3. Xem trạng thái (đợi cột STATUS chuyển sang healthy / up)
docker compose ps
# 1.4. Xem log xem có lỗi gì không (nhấn Ctrl + C để thoát xem log, không tắt DB)
docker compose logs -f postgres
# 2. Kết nối DataGrip
# 3. Thiết kế schema & viết Sequelize Migration
# 3.1. Khởi tạo cấu trúc thư mục
# Cài sequelize và pg (driver PostgreSQL cho Node.js)
npm install sequelize pg
# Cài sequelize-cli để chạy lệnh migrate & seed
npm install --save-dev sequelize-cli
# Tạo các thư mục
npx sequelize-cli init
# 3.2. Tạo 2 file migration
npx sequelize-cli migration:generate --name create-departments
npx sequelize-cli migration:generate --name create-employees
# 3.3. Chạy migration từ DB rỗng
# Phải bật Docker và PostSQL
docker compose up -d
docker compose ps

npx sequelize-cli db:migrate
# Test rollback để xem down, up có hoạt động
npx sequelize-cli db:migrate:undo:all
npx sequelize-cli db:migrate
# 3.4. Tạo seeder
npx sequelize-cli db:seed:all
# 4. Dựng PostGraphile (Đã thay postgraphile bằng GraphQL xem ở tuần 3)
npx postgraphile \
  -c "postgres://app_user:employee@localhost:5432/employee_db" \
  --schema public \
  --watch \
  --enhance-graphiql \
  -p 5000
```

# Tuần 3

```bash
# D1 - Tìm hiểu GraphQL & PostGraphile
docker compose up -d
docker compose ps
npm run graphql
# D2 - Tìm hiểu Mutation và thực hiện CRUD qua GraphQL
# Truy vấn
query GetEmployees {
  allEmployees {
    nodes {
      rowId
      employeeCode
      name
      email
      phone
      gender
      birthDate
      departmentId
      position
      role
      managerId
      joinDate
      status
      address
      avatarName
    }
  }
}
# Thêm
mutation CreateEmployee {
  createEmployee(
    input: {
      employee: {
        rowId: "EMP-TEST-001"
        employeeCode: "EMPTEST001"
        name: "Nguyen Van Test"
        email: "test001@example.com"
        phone: "0900000001"
        gender: "MALE"
        birthDate: "2000-01-15"
        departmentId: "DEPT-HR01"
        position: "Developer"
        role: "STAFF"
        joinDate: "2026-12-29"
        status: "ACTIVE"
        address: "Ha Noi"
      }
    }
  ) {
    employee {
      rowId
      employeeCode
      name
      email
    }
  }
}
# Sửa
mutation UpdateEmployee {
  updateEmployeeByRowId(
    input: {
      rowId: "EMP-004"
      employeePatch: {
        name: "Pham Quoc Anh Updated"
        position: "Senior Product Manager"
        status: "ACTIVE"
      }
    }
  ) {
    employee {
      rowId
      name
      position
      status
    }
  }
}
# Xoá
mutation DeleteEmployee {
  deleteEmployeeByRowId(
    input: {
      rowId: "EMP-TEST-001"
    }
  ) {
    deletedEmployeeId
  }
}
# Xem chi tiết
query GetEmployeeDetail {
  employeeByRowId(rowId: "EMP-004") {
    rowId
    employeeCode
    name
    email
    phone
    gender
    birthDate
    departmentId
    position
    role
    managerId
    joinDate
    status
    address
    avatarName
  }
}
# D3 - Tích hợp Frontend với dữ liệu thật
# D4 - Xây dựng NestJS API
# Tạo NestJS
npx @nestjs/cli new nest-api --package-manager npm

cd nest-api
npm install pg class-validator class-transformer @nestjs/config
npm install -D @types/pg
# Tạo .env
# Kiểm thử API
npm install @nestjs/mapped-types
npm run start:dev
# Kiểm tra tất cả nhân viên
curl http://localhost:3001/api/employees
# Kiểm thử API tạo nhân viên
curl -X POST http://localhost:3001/api/employees \
-H "Content-Type: application/json" \
-d '{
  "employeeCode": "NV_NEST_001",
  "name": "Nguyễn Văn NestJS",
  "email": "nestjs001@example.com",
  "phone": "0901234567",
  "gender": "MALE",
  "birthDate": "2000-01-15",
  "departmentId": "DEPT-ENG01",
  "position": "Backend Developer",
  "role": "STAFF",
  "joinDate": "2026-12-29",
  "status": "ACTIVE",
  "address": "Hà Nội"
}'
# Lấy thông tin
curl http://localhost:3001/api/employees/rowID
# Sửa thông tin
curl -X PATCH http://localhost:3001/api/employees/rowID \
-H "Content-Type: application/json" \
-d '{
  "position": "Senior Backend Developer"
}'

# D5 - DTO và Exception Handling
# Kiểm thử DTO - Dữ liệu kh hợp lệ
curl -X POST http://localhost:3001/api/employees \
-H "Content-Type: application/json" \
-d '{
  "employeeCode": "NV_INVALID_001",
  "name": "",
  "email": "email-sai",
  "phone": "0901234567",
  "departmentId": "DEPT-ENG01",
  "position": "Developer",
  "joinDate": "2026-12-30",
  "address": "Hà Nội"
}'
# Kiểm thử lỗi 404 - Kh tìm thấy nhân viên
curl -i http://localhost:3001/api/employees/EMP_NOT_EXIST
# Kiểm thử lỗi 409 - Trùng email
curl -X POST http://localhost:3001/api/employees \
-H "Content-Type: application/json" \
-d '{
  "employeeCode": "NV_NEST_002",
  "name": "Nguyễn Văn Test 2",
  "email": "nestjs001@example.com",
  "phone": "0901234568",
  "gender": "MALE",
  "departmentId": "DEPT-ENG01",
  "position": "Developer",
  "role": "STAFF",
  "joinDate": "2026-12-30",
  "status": "ACTIVE",
  "address": "Hà Nội"
}'
```

## Clone và chạy

```bash
docker compose up -d
docker compose ps
npx sequelize-cli db:migrate:undo:all
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:undo:all
npx sequelize-cli db:seed:all
npm run graphql
npm run dev
npm run start:dev

```
