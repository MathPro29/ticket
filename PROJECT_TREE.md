# Project Tree ของระบบ Ticket

```text
ticket/
|-- Backend/
|   |-- main.go                         # จุดเริ่มต้นของโปรแกรม: โหลด env, ต่อ DB, migrate, ติด middleware/routes
|   |-- README.md                       # เอกสารภาพรวมโปรเจคและโน้ตเกี่ยวกับ API
|   |
|   |-- configs/
|   |   |-- env.go                      # อ่าน environment variables เข้า Env struct
|   |   `-- db.go                       # สร้างการเชื่อมต่อ PostgreSQL ผ่าน GORM
|   |
|   |-- routes/
|   |   |-- auth_routes.go              # ประกอบ auth repository -> usecase -> handler -> endpoints
|   |   |-- todo_routes.go              # ประกอบ todo feature และบังคับ auth กับทุก /todos route
|   |   |-- upload_routes.go            # เลือก upload provider และ mount upload endpoint
|   |   `-- ticket_routes.go            # ประกอบ ticket feature endpoints
|   |
|   |-- internal/
|   |   |-- auth/
|   |   |   |-- handler/
|   |   |   |   `-- handler.go          # ชั้น HTTP สำหรับ register/login/me/refresh-token
|   |   |   |-- usecase/
|   |   |   |   `-- usecase.go          # business logic ของ auth เช่น register, login, refresh token
|   |   |   `-- repository/
|   |   |       `-- repository.go       # เข้าถึงฐานข้อมูลของ user และ preload role
|   |   |
|   |   |-- todos/
|   |   |   |-- handler/
|   |   |   |   `-- handler.go          # ชั้น HTTP สำหรับ todo CRUD และ parse pagination
|   |   |   |-- usecase/
|   |   |   |   `-- usecase.go          # business logic ของ todo และการเช็ค ownership
|   |   |   `-- repository/
|   |   |       `-- repository.go       # query ฐานข้อมูลสำหรับ todo CRUD
|   |   |
|   |   |-- uploads/
|   |   |   |-- handler/
|   |   |   |   `-- handler.go          # รับ multipart file และ map upload error
|   |   |   |-- usecase/
|   |   |   |   `-- usecase.go          # ส่งงาน upload ต่อให้ provider interface
|   |   |   `-- service/
|   |   |       `-- service.go          # implementation ของ mock uploader และ Cloudflare R2
|   |   |
|   |   `-- ticket/
|   |       |-- handler/
|   |       |   `-- handler.go          # handler บาง ๆ ที่ส่งต่อไป ticket usecase
|   |       |-- usecase/
|   |       |   `-- usecase.go          # ชั้น logic ของ ticket, ตอนนี้ยังผูกกับ gin.Context อยู่มาก
|   |       `-- repository/
|   |           `-- repository.go       # เข้าถึงฐานข้อมูลของ ticket และ preload relation ที่เกี่ยวข้อง
|   |
|   |-- middleware/
|   |   |-- auth.go                     # JWT auth middleware, เก็บ userId/email ลง gin context
|   |   |-- rate_limit.go               # rate limit แบบ in-memory สำหรับ global/auth/upload
|   |   `-- request_id.go               # ใส่ X-Request-ID ให้ทุก request
|   |
|   |-- models/
|   |   |-- user.go                     # ตาราง users และ relation กับ roles
|   |   |-- roles.go                    # ตาราง roles
|   |   |-- todo.go                     # ตาราง todos
|   |   |-- tickets.go                  # ตาราง tickets และ relation กับ category/priority/status/user
|   |   |-- categories.go               # ตารางอ้างอิงหมวดหมู่ของ ticket
|   |   |-- priorities.go               # ตารางอ้างอิงระดับความสำคัญของ ticket
|   |   |-- ticket_statuses.go          # ตารางอ้างอิงสถานะของ ticket
|   |   |-- ticket_replies.go           # ตาราง reply ภายใต้ ticket
|   |   |-- ticket_attachments.go       # ตารางไฟล์แนบของ ticket
|   |   `-- history.go                  # ตารางประวัติหรือ snapshot การกระทำกับ ticket
|   |
|   |-- dto/
|   |   |-- auth.go                     # DTO request/response สำหรับ auth APIs
|   |   |-- todo.go                     # DTO request/response สำหรับ todo APIs
|   |   |-- upload.go                   # DTO response สำหรับ upload API
|   |   `-- ticket.go                   # DTO request/response สำหรับ ticket
|   |
|   `-- utils/
|       |-- response.go                 # helper สำหรับ success/error response มาตรฐาน
|       |-- jwt.go                      # สร้างและ parse JWT access/refresh token
|       `-- password.go                 # helper สำหรับ hash/check password ด้วย bcrypt
|
`-- sources-data/
    `-- docker-compose.yml              # PostgreSQL container สำหรับ development บนเครื่อง local
```

## Flow การเชื่อมกันของโฟลเดอร์

flow หลักตอนรันระบบ:

```text
main.go
-> configs (env + db)
-> middleware (request-id, rate limit)
-> routes
-> handler
-> usecase
-> repository/service
-> PostgreSQL หรือ upload provider
```

ตัวอย่างที่ 1: flow ของ login

```text
POST /auth/login
-> routes/auth_routes.go
-> internal/auth/handler/handler.go
-> internal/auth/usecase/usecase.go
-> internal/auth/repository/repository.go
-> utils/password.go + utils/jwt.go
-> utils/response.go
```

ตัวอย่างที่ 2: flow ของการสร้าง todo

```text
POST /todos
-> middleware/auth.go ดึง userId จาก JWT
-> internal/todos/handler/handler.go bind CreateTodoRequest
-> internal/todos/usecase/usecase.go ตรวจ title และกฎ ownership
-> internal/todos/repository/repository.go เขียนข้อมูลลง DB
-> utils/response.go ส่ง success JSON กลับ
```

ตัวอย่างที่ 3: flow ของการอัปโหลดไฟล์

```text
POST /uploads/file
-> routes/upload_routes.go เลือก uploader จาก env
-> internal/uploads/handler/handler.go รับ multipart file
-> internal/uploads/usecase/usecase.go เรียก uploader interface
-> internal/uploads/service/service.go อัปโหลดไป mock หรือ R2
-> utils/response.go ส่ง metadata ของไฟล์กลับ
```

## หมายเหตุ

- `auth`, `todos`, และ `uploads` ทำตาม layered structure ค่อนข้างชัด
- `ticket` มี model/routes/repository แล้ว แต่ usecase ยังไม่ clean เท่ากลุ่มอื่น เพราะรับ `gin.Context` ตรง ๆ และบาง method ยังดูเหมือนทำไม่ครบ
- `sources-data` ถูกแยกออกจาก `Backend` เพื่อแยกส่วน infra ออกจาก application code
