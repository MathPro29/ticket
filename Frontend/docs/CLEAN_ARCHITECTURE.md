# Frontend Clean Architecture Guide

เอกสารนี้อธิบายการแยกชั้นโค้ด frontend หลัง refactor เพื่อให้รู้ว่าไฟล์แต่ละประเภทควรอยู่ตรงไหน และเวลาจะตามโค้ดของ function หนึ่ง ๆ ควรเริ่มเปิดจากไฟล์ใด

## Project Tree

```text
Frontend/src/
  api/
    client.ts              # Axios instance, baseURL, auth header, 401/403 interceptor
    auth.api.ts            # HTTP calls for auth endpoints only
    category.api.ts        # HTTP calls for category endpoints only
    dashboard.api.ts       # HTTP calls for dashboard endpoints only
    ticket.api.ts          # HTTP calls for ticket endpoints only
    index.ts               # Shared API exports

  mappers/
    auth.mapper.ts         # Backend user DTO -> frontend User model
    dashboard.mapper.ts    # Dashboard defaults and normalization
    ticket.mapper.ts       # Backend ticket DTO -> frontend Ticket model

  services/
    auth.service.ts        # Auth use cases used by pages
    category.service.ts    # Category use cases used by pages/components
    dashboard.service.ts   # Dashboard use cases used by dashboard widgets
    ticket.service.ts      # Ticket use cases used by ticket pages/components
    index.ts               # Service exports for UI imports

  pages/
    LoginPage.tsx          # Page-level UI and page events
    DashboardPage.tsx      # Page-level dashboard composition
    AllTicketsPage.tsx     # Page-level ticket list composition
    ReplyTicketsPage.tsx   # Page-level ticket chat/reply composition

  components/
    global/                # Reusable UI shared across features
    features/              # Feature-specific UI components

  constants/
    index.ts               # Routes, permissions, endpoint constants, query keys

  store/
    auth.store.ts          # Auth state in Zustand
    ui.store.ts            # UI state such as sidebar collapse
    app.store.ts           # Page title and breadcrumbs

  types/
    index.ts               # Shared frontend/domain TypeScript types
```

## Layer Responsibilities

```text
Page/Component -> Service -> API -> Backend
              \-> Mapper
```

`pages/` และ `components/`
ใช้แสดง UI, รับ event จากผู้ใช้, เรียก `service` ผ่าน TanStack Query หรือ mutation เท่านั้น

`services/`
เป็น application use case เช่น `login`, `listTickets`, `createTicket`; รวมหลาย API call ได้ และคืนข้อมูลที่ UI ใช้ได้เลย

`api/`
เป็น HTTP layer เท่านั้น หน้าที่คือเลือก endpoint, ยิง `apiClient`, และคืน Axios response

`mappers/`
แปลงข้อมูลจาก backend DTO ให้เป็น frontend model เช่น `RawTicket` -> `Ticket`

`types/`
เก็บ type ที่ frontend ใช้ร่วมกัน เช่น `User`, `Ticket`, `DashboardSummary`

`constants/`
เก็บค่าคงที่ เช่น route path, permission key, API endpoint

## Function Access Map

### Login

```text
LoginPage.tsx
  -> authService.login()
    -> authApi.login()
    -> authApi.getMe()
    -> mapUser()
```

ไฟล์ที่เกี่ยวข้อง:

```text
src/pages/LoginPage.tsx
src/services/auth.service.ts
src/api/auth.api.ts
src/mappers/auth.mapper.ts
src/store/auth.store.ts
```

### Dashboard Summary

```text
DashboardPage.tsx / PieChartStatus.tsx
  -> dashboardService.getSummary()
    -> dashboardApi.getSummary()
    -> normalizeDashboardSummary()
```

ไฟล์ที่เกี่ยวข้อง:

```text
src/pages/DashboardPage.tsx
src/components/features/PieChartStatus.tsx
src/services/dashboard.service.ts
src/api/dashboard.api.ts
src/mappers/dashboard.mapper.ts
```

### Ticket List

```text
AllTicketsPage.tsx / RecentTickets.tsx / AnalyticsGraph.tsx
  -> ticketService.listTickets()
    -> ticketApi.list()
    -> mapTicket()
```

ไฟล์ที่เกี่ยวข้อง:

```text
src/pages/AllTicketsPage.tsx
src/components/features/RecentTickets.tsx
src/components/features/AnalyticsGraph.tsx
src/services/ticket.service.ts
src/api/ticket.api.ts
src/mappers/ticket.mapper.ts
```

### Create Ticket

```text
AdminLayout.tsx
  -> NewTicketModal.tsx
  -> ticketService.createTicket()
    -> ticketApi.create()
    -> mapTicket()
```

ไฟล์ที่เกี่ยวข้อง:

```text
src/layouts/AdminLayout.tsx
src/components/features/NewTicketModal.tsx
src/services/ticket.service.ts
src/api/ticket.api.ts
src/mappers/ticket.mapper.ts
```

### Reply / Close Ticket

```text
ReplyTicketsPage.tsx
  -> Chatwindow.tsx
  -> ticketService.addHistory()
    -> ticketApi.addHistory()

ReplyTicketsPage.tsx
  -> Chatwindow.tsx
  -> ticketService.updateStatus()
    -> ticketApi.updateStatus()
    -> mapTicket()
```

ไฟล์ที่เกี่ยวข้อง:

```text
src/pages/ReplyTicketsPage.tsx
src/components/features/Chatwindow.tsx
src/services/ticket.service.ts
src/api/ticket.api.ts
src/mappers/ticket.mapper.ts
```

### Category List

```text
NewTicketModal.tsx
  -> categoryService.list()
    -> categoryApi.list()
```

ไฟล์ที่เกี่ยวข้อง:

```text
src/components/features/NewTicketModal.tsx
src/services/category.service.ts
src/api/category.api.ts
```

## Rules For Adding New Code

1. ถ้าเป็น endpoint ใหม่ ให้เริ่มที่ `constants/index.ts` เพื่อเพิ่ม path ใน `API_ENDPOINTS`
2. สร้างหรือแก้ไฟล์ใน `api/` เพื่อยิง HTTP
3. ถ้า backend response ไม่ตรงกับ UI ให้สร้าง mapper ใน `mappers/`
4. สร้าง method ใน `services/` เพื่อให้ page/component เรียกใช้งาน
5. Page/component ห้าม import `apiClient` โดยตรง ให้เรียกผ่าน `service`
6. ถ้า type ใช้ร่วมหลายไฟล์ ให้ใส่ใน `types/index.ts`
7. ถ้า component ใช้เฉพาะ feature เดียว ให้อยู่ `components/features/`
8. ถ้า component ใช้ซ้ำได้หลายหน้า ให้อยู่ `components/global/`

## Example Pattern

```typescript
// api/example.api.ts
export const exampleApi = {
  list: () => apiClient.get<ApiResponse<RawExample[]>>(API_ENDPOINTS.EXAMPLE.LIST),
};

// mappers/example.mapper.ts
export function mapExample(raw: RawExample): Example {
  return {
    id: raw.id,
    name: raw.exampleName,
  };
}

// services/example.service.ts
export const exampleService = {
  async list(): Promise<Example[]> {
    const response = await exampleApi.list();
    return response.data.data.map(mapExample);
  },
};
```

