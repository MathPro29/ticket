import { useEffect, useMemo, useState } from 'react';
import type { UIEvent } from 'react';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import Filtersbar from '@/components/global/Filtersbar';
import TicketReplyCard from '@/components/global/TicketReplyCard';
import ChatWindow from '@/components/features/Chatwindow';
import { sample_data } from '@/app/data/SampleData';
import type { Ticket } from '@/types';
import {
  getTotalPages,
  paginateTickets as paginateItems,
  searchAndFilterTickets,
  sortTicketsByDate,
  filterTicketsByPriority,
} from '@/utils';
import type { TicketSortOrder } from '@/utils';

// ===== ประเภทข้อมูลที่ใช้ในหน้านี้ =====
interface TicketsPage {
  data: Ticket[];
  currentPage: number;
  totalPages: number;
}

interface TicketQueryFilters {
  searchText: string;
  statusFilter: string;
  priorityFilter: string;
  sortBy: TicketSortOrder;
  linkedTicketId: number | null;
}

const PAGE_SIZE = 10;

// ===== ฟังก์ชันช่วยดันตั๋วจากหน้า All Tickets ไว้บนสุดของผลลัพธ์ =====
function pinLinkedTicketToTop(tickets: readonly Ticket[], linkedTicketId: number | null) {
  if (!linkedTicketId) return [...tickets];

  const linkedTicket = tickets.find((ticket) => ticket.id === linkedTicketId);
  if (!linkedTicket) return [...tickets];

  return [
    linkedTicket,
    ...tickets.filter((ticket) => ticket.id !== linkedTicketId),
  ];
}

// ===== ฟังก์ชันช่วยแบ่งหน้าแบบครั้งละ 10 รายการ =====
function paginateTickets(tickets: readonly Ticket[], page: number): TicketsPage {
  return {
    data: paginateItems(tickets, page, PAGE_SIZE),
    currentPage: page,
    totalPages: getTotalPages(tickets.length, PAGE_SIZE),
  };
}

// ===== ฟังก์ชันช่วยเลือกตั๋วที่กำลังเปิดอยู่ =====
function resolveActiveTicket(tickets: readonly Ticket[], activeTicketId: number | null) {
  if (tickets.length === 0) return null;
  return tickets.find((ticket) => ticket.id === activeTicketId) || tickets[0];
}

// ===== ฟังก์ชันช่วยอ่าน ticketId จาก URL =====
function parseTicketId(ticketIdParam: string | null) {
  if (!ticketIdParam) return null;

  const ticketId = Number(ticketIdParam);
  return Number.isNaN(ticketId) ? null : ticketId;
}

// ===== TanStack Infinite Query สำหรับรายการตั๋ว =====
function useInfiniteTicketsQuery(filters: TicketQueryFilters) {
  return useInfiniteQuery<TicketsPage>({
    queryKey: [
      'reply-tickets',
      filters.searchText,
      filters.statusFilter,
      filters.priorityFilter,
      filters.sortBy,
      filters.linkedTicketId,
    ],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const page = Number(pageParam);

      // ===== สำหรับต่อ Backend ภายหลัง =====
      // เปลี่ยน block mock ด้านล่างเป็น axios/apiClient ได้ที่นี่ เช่น:
      // const response = await apiClient.get('/ticket/admin', {
      //   params: {
      //     page,
      //     limit: PAGE_SIZE,
      //     search: filters.searchText,
      //     status: filters.statusFilter,
      //     priority: filters.priorityFilter,
      //     sortBy: filters.sortBy,
      //   },
      // });
      // return response.data;

      const searchedAndStatusTickets = searchAndFilterTickets(sample_data, filters.searchText, filters.statusFilter);
      const filteredByPriorityTickets = filterTicketsByPriority(searchedAndStatusTickets, filters.priorityFilter);
      const sortedTickets = sortTicketsByDate(filteredByPriorityTickets, filters.sortBy);
      const pinnedTickets = pinLinkedTicketToTop(sortedTickets, filters.linkedTicketId);

      return paginateTickets(pinnedTickets, page);
    },
    getNextPageParam: (lastPage) => {
      if (lastPage.currentPage < lastPage.totalPages) {
        return lastPage.currentPage + 1;
      }

      return undefined;
    },
  });
}

// ===== Component หลักของหน้า Reply Tickets =====
export function ReplyTicketsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const ticketIdParam = searchParams.get('ticketId');
  const linkedTicketId = parseTicketId(ticketIdParam);

  // ===== State สำหรับควบคุม filter และรายการที่เลือก =====
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState<TicketSortOrder>('latest');
  const [activeTicketId, setActiveTicketId] = useState<number | null>(() => linkedTicketId);

  // ===== Sync ตั๋วที่เลือกกับ ticketId บน URL เมื่อกดมาจากหน้า All Tickets =====
  useEffect(() => {
    setActiveTicketId(linkedTicketId);
  }, [linkedTicketId]);

  const queryClient = useQueryClient();

  // ===== โหลดรายการตั๋วแบบ infinite ครั้งละ 10 รายการ =====
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isPending,
  } = useInfiniteTicketsQuery({ searchText, statusFilter, priorityFilter, sortBy, linkedTicketId });

  // ===== ฟังก์ชันจัดการเมื่อส่งข้อความตอบกลับตั๋วสถานะ Open =====
  const handleReplySent = (ticketId: number) => {
    // 1. อัปเดตข้อมูลตั๋วในตัวแปร sample_data ที่เป็น Mock
    const localTicket = sample_data.find((t) => t.id === ticketId) as any;
    if (localTicket && localTicket.status === 'Open') {
      localTicket.status = 'In Progress';
    }

    // 2. อัปเดต TanStack Query cache ทันทีเพื่อความลื่นไหลของ UI
    queryClient.setQueryData(
      ['reply-tickets', searchText, statusFilter, priorityFilter, sortBy, linkedTicketId],
      (oldData: any) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          pages: oldData.pages.map((page: any) => ({
            ...page,
            data: page.data.map((t: any) =>
              t.id === ticketId && t.status === 'Open'
                ? { ...t, status: 'In Progress' }
                : t
            ),
          })),
        };
      }
    );
  };

  // ===== ฟังก์ชันจัดการเมื่อยืนยันการปิดตั๋ว (Close Ticket) =====
  const handleCloseTicketConfirm = (ticketId: number, reason: string) => {
    // 1. อัปเดตข้อมูลตั๋วในตัวแปร sample_data ที่เป็น Mock
    const localTicket = sample_data.find((t) => t.id === ticketId) as any;
    if (localTicket) {
      localTicket.status = 'Closed';
      console.log(`Ticket ${ticketId} is closed. Reason: ${reason}`);
    }

    // 2. อัปเดต TanStack Query cache
    queryClient.setQueryData(
      ['reply-tickets', searchText, statusFilter, priorityFilter, sortBy, linkedTicketId],
      (oldData: any) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          pages: oldData.pages.map((page: any) => ({
            ...page,
            data: page.data.map((t: any) =>
              t.id === ticketId
                ? { ...t, status: 'Closed' }
                : t
            ),
          })),
        };
      }
    );
  };

  // ===== รวมข้อมูลทุกหน้าที่โหลดแล้วให้เป็น array เดียว =====
  const loadedTickets = useMemo(
    () => data?.pages.flatMap((page) => page.data) ?? [],
    [data]
  );

  // ===== ตั๋วที่แสดงในหน้าต่างสนทนาด้านขวา =====
  const activeTicket = useMemo(
    () => resolveActiveTicket(loadedTickets, activeTicketId),
    [loadedTickets, activeTicketId]
  );

  const currentActiveId = activeTicket?.id ?? null;

  // ===== เลือกตั๋วจากหน้า Reply Tickets โดยไม่ปักหมุดขึ้นบนสุด =====
  const handleSelectTicket = (ticketId: number) => {
    setActiveTicketId(ticketId);

    if (ticketIdParam) {
      setSearchParams({});
    }
  };

  // ===== ตรวจจับการ scroll ถึงล่างสุดเพื่อโหลดหน้าถัดไป =====
  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    const target = event.currentTarget;
    const isNearBottom = target.scrollHeight - target.scrollTop <= target.clientHeight + 50;

    if (isNearBottom && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  return (
    <div className="h-full flex flex-col gap-4 overflow-hidden">
      {/* ===== ส่วนหัวและตัวกรองข้อมูล ===== */}
      <div className="flex justify-between items-center w-full bg-white p-4 rounded-lg border border-gray-200 shadow-sm shrink-0">
        <div className="flex flex-col mr-4 shrink-0">
          <h1 className="text-lg font-semibold text-gray-900 leading-tight">Reply Tickets</h1>
          <span className="text-xs text-gray-500">
            {isPending ? 'Loading queue...' : `${loadedTickets.length} tickets loaded`}
          </span>
        </div>

        <div className="flex-1">
          <Filtersbar
            searchText={searchText}
            onSearchChange={setSearchText}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            priorityFilter={priorityFilter}
            onPriorityChange={setPriorityFilter}
            sortBy={sortBy}
            onSortChange={(value) => setSortBy(value as TicketSortOrder)}
          />
        </div>
      </div>

      {/* ===== พื้นที่หลัก แบ่งซ้ายเป็นรายการตั๋ว และขวาเป็นหน้าต่างตอบกลับ ===== */}
      <div className="flex-1 flex gap-4 min-h-0">
        <div
          onScroll={handleScroll}
          className="w-80 flex flex-col gap-3 overflow-y-auto pr-1 shrink-0"
        >
          {/* ===== รายการตั๋วด้านซ้าย ===== */}
          {isPending ? (
            <div className="text-center text-gray-500 py-8 text-sm">Loading tickets...</div>
          ) : loadedTickets.length > 0 ? (
            <>
              {loadedTickets.map((ticket) => (
                <TicketReplyCard
                  key={ticket.id}
                  ticket={ticket}
                  isActive={ticket.id === currentActiveId}
                  onClick={() => handleSelectTicket(ticket.id)}
                />
              ))}

              {/* ===== สถานะระหว่างโหลดหน้าเพิ่ม ===== */}
              {isFetchingNextPage && (
                <div className="text-center text-xs text-gray-400 py-2">
                  Loading more tickets...
                </div>
              )}
            </>
          ) : (
            <div className="h-40 flex flex-col items-center justify-center bg-gray-50/50 border border-dashed rounded-lg p-4 text-center">
              <span className="text-gray-400 text-sm">No tickets found matching filters</span>
            </div>
          )}
        </div>

        {/* ===== หน้าต่างสนทนาและตอบกลับด้านขวา ===== */}
        <div className="flex-1 bg-white border border-gray-200 shadow-sm rounded-lg min-w-0 h-full overflow-hidden">
          <ChatWindow
            ticket={activeTicket}
            onReplySent={handleReplySent}
            onCloseTicketConfirm={handleCloseTicketConfirm}
          />
        </div>
      </div>
    </div>
  );
}
