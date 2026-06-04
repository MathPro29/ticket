import dayjs from 'dayjs';
import type { Ticket } from '@/types';

// ===== ประเภทข้อมูลสำหรับเรียงลำดับตั๋ว =====
export type TicketSortOrder = 'latest' | 'earliest';

// ===== ฟังก์ชันช่วยค้นหาตั๋วจาก keyword =====
export function searchTickets(tickets: readonly Ticket[], searchText: string) {
  const keyword = searchText.toLowerCase().trim();
  if (!keyword) return [...tickets];

  return tickets.filter((ticket) => {
    return (
      ticket.ticketNo.toLowerCase().includes(keyword) ||
      ticket.title.toLowerCase().includes(keyword) ||
      ticket.description.toLowerCase().includes(keyword) ||
      ticket.customer.toLowerCase().includes(keyword) ||
      ticket.category.toLowerCase().includes(keyword)
    );
  });
}

// ===== ฟังก์ชันช่วยกรองตั๋วตามสถานะ =====
export function filterTicketsByStatus(tickets: readonly Ticket[], statusFilter: string) {
  if (statusFilter === 'all') return [...tickets];

  return tickets.filter(
    (ticket) => ticket.status.toLowerCase() === statusFilter.toLowerCase()
  );
}

// ===== ฟังก์ชันรวม search และ filter สำหรับหน้าที่ใช้รายการตั๋ว =====
export function searchAndFilterTickets(
  tickets: readonly Ticket[],
  searchText: string,
  statusFilter: string
) {
  const searchedTickets = searchTickets(tickets, searchText);
  return filterTicketsByStatus(searchedTickets, statusFilter);
}

// ===== Priority Filter =====
export function filterTicketsByPriority(tickets: readonly Ticket[], priorityFilter: string) {
  if (priorityFilter === 'all') return [...tickets];

  return tickets.filter(
    (ticket) => ticket.priority.toLowerCase() === priorityFilter.toLowerCase()
  );
}

// ===== ฟังก์ชันช่วยเรียงลำดับตั๋วตามวันที่สร้าง =====
export function sortTicketsByDate(tickets: readonly Ticket[], sortBy: TicketSortOrder) {
  return [...tickets].sort((a, b) => {
    const timeA = dayjs(a.createdAt || a.created_at).valueOf();
    const timeB = dayjs(b.createdAt || b.created_at).valueOf();

    return sortBy === 'latest' ? timeB - timeA : timeA - timeB;
  });
}

// ===== ฟังก์ชันช่วยแบ่งหน้ารายการตั๋ว =====
export function paginateTickets<T>(items: readonly T[], page: number, pageSize: number) {
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;

  return items.slice(startIndex, endIndex);
}

// ===== ฟังก์ชันช่วยคำนวณจำนวนหน้าทั้งหมด =====
export function getTotalPages(totalItems: number, pageSize: number) {
  return Math.ceil(totalItems / pageSize);
}
