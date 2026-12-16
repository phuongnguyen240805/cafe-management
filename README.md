# Cafe Ordering System

This is a full-stack web application for a Cafe Ordering System, built with React.js for the frontend, Node.js/Express.js for the backend, and Supabase for the database and authentication.

## Features

### Admin Module

- Manages staff accounts
- Manages products/menu
- Views sales/orders
- Monitors system activity

### Staff Module

- Login required
- Manages incoming customer orders
- Updates order status
- Handles cashier/order processing

### Customer Module

- No login required
- Browse menu
- Add products to cart
- Place orders

## Technology Stack

- **Frontend**: React.js, HTML5, CSS3, JavaScript, React Router, Axios, Vite
- **Backend**: Node.js, Express.js
- **Database & Authentication**: Supabase (PostgreSQL Database, username + password authentication using app-managed users table)

## Setup Guide

Follow these steps to set up and run the Cafe Ordering System on your local machine.

### 1. Supabase Setup

1.  **Create a New Supabase Project**:
    - Go to [Supabase](https://supabase.com/) and sign in or create an account.
    - Click on

    `New project` to create a new project.
    - Choose an organization, enter a project name (e.g., `cafe-ordering-system`), set a strong database password, and select a region.
    - Wait for your project to be provisioned.

2.  **Run SQL Schema**:
    - Once your project is ready, navigate to the `SQL Editor` in the Supabase dashboard.
    - Click on `New query`.
    - Copy the content of the `database.sql` file from the root of this project.
    - Paste the SQL into the query editor and click `Run`.
    - This will create all necessary tables (`users`, `categories`, `products`, `orders`, `order_items`) and seed initial data.

3.  **Configure Row Level Security (RLS)**:
    - Go to `Authentication` -> `Policies` in the Supabase dashboard.
    - For each table (`users`, `categories`, `products`, `orders`, `order_items`), you will need to set up RLS policies based on your application logic. For a quick start, you can disable RLS for development, but it is highly recommended to enable and configure it for production.
    - **Example for `products` table (read-only for public, full access for admin/staff):**
      - Create a new policy for `SELECT` operations.
      - Enable for `anon` and `authenticated` roles.
      - Using expression: `true` (allows all reads)
      - Create a new policy for `INSERT`, `UPDATE`, `DELETE` operations.
      - Enable for `authenticated` role.
      - Using expression: `auth.jwt() ->> 'role' = 'admin' OR auth.jwt() ->> 'role' = 'staff'`

4.  **Get Supabase API Keys**:
    - Go to `Project Settings` -> `API`.
    - Note down your `Project URL` (SUPABASE_URL) and `anon public` key (SUPABASE_ANON_KEY).

### 2. Backend Setup (Node.js/Express)

1.  **Navigate to the backend directory**:

    ```bash
    cd cafe-ordering-system/backend
    ```

2.  **Install dependencies**:

    ```bash
    npm install
    ```

3.  **Create `.env` file**:
    - Create a file named `.env` in the `backend` directory.
    - Copy the content from `.env.example` into your new `.env` file.
    - Replace the placeholder values with your actual Supabase URL and Anon Key, and generate a strong JWT secret.

    ```
    PORT=5000
    SUPABASE_URL=YOUR_SUPABASE_URL
    SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
    JWT_SECRET=YOUR_VERY_STRONG_SECRET_KEY
    ```

4.  **Run the backend server**:
    ```bash
    npm start
    # Or for development with nodemon:
    npm run dev
    ```

    - The server will run on `http://localhost:5000`.

### 3. Frontend Setup (React)

1.  **Navigate to the frontend directory**:

    ```bash
    cd cafe-ordering-system/frontend
    ```

2.  **Install dependencies**:

    ```bash
    npm install
    ```

3.  **Run the frontend application**:
    ```bash
    npm run dev
    ```

    - The application will typically open in your browser at `http://localhost:3000`.

### 4. VS Code Setup

1.  **Open Project in VS Code**:
    - Open VS Code.
    - Go to `File` > `Open Folder...` and select the `cafe-ordering-system` directory.

2.  **Recommended Extensions**:
    - **ESLint**: For linting JavaScript/TypeScript code.
    - **Prettier - Code formatter**: For consistent code formatting.
    - **DotEnv**: For syntax highlighting of `.env` files.
    - **PostgreSQL**: For interacting with your Supabase database directly from VS Code (optional).

3.  **Terminal Usage**:
    - You can open two integrated terminals in VS Code (`Terminal` > `New Terminal`).
    - In one terminal, navigate to `backend` and run `npm run dev`.
    - In the other terminal, navigate to `frontend` and run `npm run dev`.

## Initial Admin User

After running the `database.sql` script, an initial admin user is created with the following credentials:

- **Username**: `jireh`
- **Password**: `faith` (You should change this immediately after your first login and generate a new hash for the database).

**Note**: Passwords are stored as bcrypt hashes in the `database.sql` file. When creating new users or changing passwords, ensure you hash them using `bcryptjs` in your backend before storing them in Supabase.

## Project Structure

```
cafe-ordering-system/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── supabase.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── productController.js
│   │   │   ├── orderController.js
│   │   │   ├── staffController.js
│   │   │   └── reportController.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js
│   │   │   ├── roleMiddleware.js
│   │   │   └── errorMiddleware.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── productRoutes.js
│   │   │   ├── orderRoutes.js
│   │   │   ├── staffRoutes.js
│   │   │   └── reportRoutes.js
│   │   ├── services/ (Not implemented in this basic version, but good for separation of concerns)
│   │   ├── utils/ (Not implemented in this basic version, but good for helper functions)
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   ├── package.json
│   └── nodemon.json (for development)
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── assets/
│   │   │   ├── images/
│   │   │   ├── icons/
│   │   │   └── styles/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Navbar.jsx
│   │   │   │   └── ... (other common components)
│   │   │   ├── admin/
│   │   │   ├── staff/
│   │   │   └── customer/
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── CartContext.jsx
│   │   ├── hooks/ (Not implemented in this basic version)
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   └── Dashboard.jsx
│   │   │   ├── staff/
│   │   │   │   └── StaffDashboard.jsx
│   │   │   ├── customer/
│   │   │   │   ├── Home.jsx
│   │   │   │   ├── Menu.jsx
│   │   │   │   ├── Cart.jsx
│   │   │   │   └── Checkout.jsx
│   │   │   └── auth/
│   │   │       └── Login.jsx
│   │   ├── routes/ (Not explicitly used as separate files, but logic is in App.jsx)
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/ (Not implemented in this basic version)
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
└── database.sql
```

## Chạy bằng Docker

Yêu cầu Docker Desktop với Linux containers. Dự án vẫn dùng Supabase bên ngoài; Compose không tạo Supabase/PostgreSQL thay thế.

1. Sao chép `backend/.env.example` thành `backend/.env` nếu chưa có. Điền SUPABASE_URL, khóa backend phù hợp và JWT_SECRET ngẫu nhiên. Không commit file .env.
2. Tạo schema bằng database.sql trên Supabase, áp dụng migration phù hợp và cấu hình storage/policies theo nghiệp vụ.
3. Tại thư mục gốc chạy:

```powershell
docker compose up -d --build
docker compose ps
docker compose logs --tail=80 backend
```

Mở http://localhost:8080. Nginx phục vụ React và chuyển /api/ đến backend:5000. Backend không mở cổng trực tiếp ra máy; các URL debug bị chặn tại nginx. Healthcheck backend gọi API sản phẩm nên sẽ báo unhealthy nếu Supabase chưa cấu hình/kết nối được.

```powershell
# Dừng dịch vụ (không xóa dữ liệu Supabase)
docker compose down
# Chạy migration khi đã cung cấp DATABASE_URL trong backend/.env
# Script chạy tất cả migration theo tên file, không có sổ theo dõi phiên bản:
# kiểm tra SQL trước, không chạy lại tùy tiện trên dữ liệu thật.
docker compose run --rm backend npm run migrate
```

Frontend Docker dùng API cùng origin, không cần frontend/.env. Không đặt secret trong biến VITE_. Cổng 8080 chỉ bind loopback; cấu hình hiện tại dành cho local, không phải triển khai production công khai. Những vấn đề nghiệp vụ/bảo mật đã ghi Issue vẫn cần được sửa trước production.

## Toàn bộ hệ thống chạy local bằng Docker (không cần Supabase cloud)

Cấu hình Compose hiện tại dùng PostgreSQL 17 + PostgREST nội bộ và upload volume local.

```powershell
node docker/setup-local.cjs
docker compose up -d --build
docker compose ps
```

Mở http://localhost:8080. Đăng nhập bằng username `admin`; mật khẩu là `ADMIN_PASSWORD` trong file `.env` ở thư mục gốc (được tạo ngẫu nhiên, không commit). File `backend/.env` và `frontend/.env` không được dùng bởi stack Docker này.

Database tự tạo schema, seed menu và áp dụng các migration khi volume database trống lần đầu. Bootstrap tạo admin nếu chưa có, không đổi mật khẩu tài khoản đã tồn tại. `docker compose down` giữ database và ảnh upload. Không dùng `down -v` trừ khi muốn xóa toàn bộ dữ liệu local. Khi schema thay đổi sau lần khởi tạo, cần migration có kiểm soát; init SQL không tự chạy lại.

PostgreSQL và PostgREST không publish cổng host; chỉ Express truy cập REST. Ảnh upload lưu trong volume `upload_data`, URL cùng origin `/uploads/`. Hiện ảnh minh chứng theo mô hình cũ có URL công khai: chỉ dùng dữ liệu thử nghiệm, cần cơ chế truy cập riêng trước production. Đây là cấu hình local; không dùng làm hệ thống Internet production khi các Issue bảo mật chưa được xử lý.

## Giao diện quản lý, Việt/Anh và checkout Việt Nam

Xem [hướng dẫn cấu hình thanh toán/GHN](docs/vietnam-checkout-ghn.md). Frontend hỗ trợ VI/EN; checkout dùng VND, Techcombank và COD/tiền mặt. GHN cần GHN_TOKEN và GHN_SHOP_ID phía backend. Chưa cấu hình thì vẫn chọn địa chỉ đầy đủ, nhưng chỉ đặt mang đi/tại quán; hệ thống không dùng phí giao hàng giả.

Database có sẵn: áp dụng riêng migrations/007_vietnam_checkout.sql và migrations/008_demo_prices_vnd.sql sau khi sao lưu. Không chạy lại tất cả migration cũ.

## Tài khoản khách hàng & Đơn mua

Khách xem menu tự do, cần đăng ký/đăng nhập để đặt món. Mục Đơn mua chỉ hiển thị đơn của tài khoản hiện tại; API tra cứu và ảnh thanh toán đã chuyển sang kiểm tra quyền sở hữu. Đơn cũ chưa gắn tài khoản vẫn do Admin/Staff quản lý. Xem [hướng dẫn quyền riêng tư và migration](docs/customer-accounts.md).

## Deploy Dokploy

Dùng loại **Docker Compose**, nhánh `main`, đường dẫn **`./compose.dokploy.yaml`**. Gắn domain vào `frontend`, port `80`, HTTPS. Điền secret và `ALLOWED_ORIGINS` trong Environment. File `compose.yaml` tiếp tục dành cho local. Xem [hướng dẫn Dokploy](docs/deploy-dokploy.md).
