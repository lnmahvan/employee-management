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

npx postgraphile \
  -c "postgres://app_user:employee@localhost:5432/employee_db" \
  --schema public \
  --watch \
  --enhance-graphiql \
  -p 5000
```

# Tuần 3 - 1: Tìm hiểu GraphQL và PostGraphile

2: Viết Query và Mutation
3: Tích hợp Frontend với dữ liệu thật
4: Xây dựng NestJS API
5: DTO và Exception Handling

# -------------

Kiểm tra môi trường

```bash
node -v
npm -v
```

Tạo project

```bash
npx create-next-app@latest green-garden
```

Tổ chức cấu trúc thư mục

```bash
mkdir -p src/components/layout
mkdir -p src/components/products
mkdir -p src/components/cart
mkdir -p src/data
mkdir -p src/types
mkdir -p src/contexts
mkdir -p src/lib
```

Day 23/12
Kiểm tra sau khi sửa

```bash
npx tsc --noEmit
npm run build
```

# Tuần 2 - Thiết kế database & Sequelize

<!-- Chạy ở database -->

```bash
docker compose up -d
docker compose ps

npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all

npm run graphql:dev
```

<!-- Chạy ở green-garden -->

```bash
npx postgraphile \
  -c "postgres://postgres:green_garden_dev@localhost:5432/green_garden" \
  --schema public \
  --watch \
  --enhance-graphiql \
  -p 5000
```

---

Chạy dự án

```bash
npm run dev
```

## II. DB

Tạo .env

Tạo compose.yaml

1. Khởi chạy

```bash
# 1. Kiểm tra Docker đã sẵn sàng chưa
docker version
# 2. Tải image (nếu chưa có) và bật PostgreSQL chạy ngầm (-d = detached)
docker compose up -d
# 3. Xem trạng thái (đợi cột STATUS chuyển sang healthy / up)
docker compose ps
# 4. Xem log xem có lỗi gì không (nhấn Ctrl + C để thoát xem log, không tắt DB)
docker compose logs -f postgres
```

2. Kết nối DataGrip
3. Thiết kế schema & viết Sequelize Migration
   A. Khởi tạo cấu trúc thư mục

```bash
# Cài sequelize và pg (driver PostgreSQL cho Node.js)
npm install sequelize pg
# Cài sequelize-cli để chạy lệnh migrate & seed
npm install --save-dev sequelize-cli
# Tạo các thư mục
npx sequelize-cli init
```

B. Tạo 2 file migration

```bash
npx sequelize-cli migration:generate --name create-departments
npx sequelize-cli migration:generate --name create-employees
```

C. Chạy migration từ DB rỗng

```bash
# Phải bật Docker và PostSQL
docker compose up -d
docker compose ps

npx sequelize-cli db:migrate
# Test rollback để xem down, up có hoạt động
npx sequelize-cli db:migrate:undo:all
npx sequelize-cli db:migrate
```

D. Tạo seeder

```bash
npx sequelize-cli db:seed:all
```

4. Dựng PostGraphile

```bash
npx postgraphile \
  -c "postgres://app_user:your_strong_password_here@localhost:5432/employee_db" \
  --schema public \
  --watch \
  --enhance-graphiql \
  -p 5000
```

![alt text](image.png)
![alt text](image-1.png)
![alt text](image-2.png)

# Tuần 3

D1 - Tìm hiểu GraphQL & PostGraphile

```bash
docker compose up -d
docker compose ps
npm run graphql
```

D2 - Tìm hiểu Mutation và thực hiện CRUD qua GraphQL

```bash
# Truy vấn
query GetEmployees {
  allEmployees {
    nodes {
      id
      employeeCode
      name
      email
      phone
      gender
      position
      status
      departmentId
    }
  }
}
# Thêm
mutation CreateEmployee {
  createEmployee(
    input: {
      employee: {
        rowId: "emp-test-001"
        employeeCode: "NV_TEST_001"
        name: "Nguyễn Văn Test"
        email: "test001@example.com"
        phone: "0900000001"
        gender: "Nam"
        birthDate: "2000-01-15"
        departmentId: "dept-001"
        position: "Developer"
        role: "staff"
        managerId: null
        joinDate: "2026-12-28"
        status: "active"
        address: "Hà Nội"
        avatarName: "default.png"
      }
    }
  ) {
    employee {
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
      createdAt
      updatedAt
    }
  }
}
# Sửa
mutation UpdateEmployeeByRowId {
  updateEmployeeByRowId(
    input: {
      rowId: "emp-test-001"
      employeePatch: {
        position: "Senior Developer"
        phone: "0912345678"
        address: "Hà Nội, Việt Nam"
      }
    }
  ) {
    employee {
      rowId
      employeeCode
      name
      phone
      position
      address
      updatedAt
    }
  }
}
# Xoá
mutation DeleteEmployeeByRowId {
  deleteEmployeeByRowId(
    input: {
      rowId: "emp-test-001"
    }
  ) {
    employee {
      rowId
      employeeCode
      name
    }
  }
}
```

D3 - Tích hợp Frontend với dữ liệu thật
D4 - Xây dựng NestJS API
D5 - DTO và Exception Handling
