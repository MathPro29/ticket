import { useEffect, useMemo, useState } from 'react';
import type { UIEvent } from 'react';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import Filtersbar from '@/components/global/Filtersbar';
import TicketReplyCard from '@/components/global/TicketReplyCard';
import ChatWindow from '@/components/features/Chatwindow';
import { useAuthStore } from '@/store';
import { ticketService } from '@/services';
import type { Ticket } from '@/types';
import { toast } from 'react-toastify';
import {
  getTotalPages,
  paginateTickets as paginateItems,
  searchAndFilterTickets,
  sortTicketsByDate,
  filterTicketsByPriority,
} from '@/utils';
import type { TicketSortOrder } from '@/utils';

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

function pinLinkedTicketToTop(tickets: readonly Ticket[], linkedTicketId: number | null) {
  if (!linkedTicketId) return [...tickets];

  const linkedTicket = tickets.find((ticket) => ticket.id === linkedTicketId);
  if (!linkedTicket) return [...tickets];

  return [linkedTicket, ...tickets.filter((ticket) => ticket.id !== linkedTicketId)];
}

function paginateTickets(tickets: readonly Ticket[], page: number): TicketsPage {
  return {
    data: paginateItems(tickets, page, PAGE_SIZE),
    currentPage: page,
    totalPages: getTotalPages(tickets.length, PAGE_SIZE),
  };
}

function resolveActiveTicket(tickets: readonly Ticket[], activeTicketId: number | null) {
  if (tickets.length === 0) return null;
  return tickets.find((ticket) => ticket.id === activeTicketId) || tickets[0];
}

function parseTicketId(ticketIdParam: string | null) {
  if (!ticketIdParam) return null;

  const ticketId = Number(ticketIdParam);
  return Number.isNaN(ticketId) ? null : ticketId;
}

function useInfiniteTicketsQuery(filters: TicketQueryFilters) {
  const roles = useAuthStore.getState().roles;
  const isAdmin = roles.includes('admin') || roles.includes('superadmin');

  return useInfiniteQuery<TicketsPage>({
    queryKey: [
      'reply-tickets',
      filters.searchText,
      filters.statusFilter,
      filters.priorityFilter,
      filters.sortBy,
      filters.linkedTicketId,
      isAdmin,
    ],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const page = Number(pageParam);
      const tickets = await ticketService.listTickets(isAdmin);

      const searchedAndStatusTickets = searchAndFilterTickets(
        tickets,
        filters.searchText,
        filters.statusFilter
      );
      const filteredByPriorityTickets = filterTicketsByPriority(
        searchedAndStatusTickets,
        filters.priorityFilter
      );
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

export function ReplyTicketsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const ticketIdParam = searchParams.get('ticketId');
  const linkedTicketId = parseTicketId(ticketIdParam);

  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState<TicketSortOrder>('latest');
  const [activeTicketId, setActiveTicketId] = useState<number | null>(() => linkedTicketId);

  useEffect(() => {
    setActiveTicketId(linkedTicketId);
  }, [linkedTicketId]);

  const queryClient = useQueryClient();
  const roles = useAuthStore((state) => state.roles);
  const isAdmin = roles.includes('admin') || roles.includes('superadmin');

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isPending,
  } = useInfiniteTicketsQuery({ searchText, statusFilter, priorityFilter, sortBy, linkedTicketId });

  const replyMutation = useMutation({
    mutationFn: async ({
      ticketId,
      message,
      files,
      link,
    }: {
      ticketId: number;
      message: string;
      files?: File[];
      link?: string;
    }) => {
      const hasFiles = files && files.length > 0;
      if (hasFiles || link) {
        const formData = new FormData();
        formData.append('description', message);
        if (hasFiles) {
          files.forEach(file => {
            formData.append('file', file);
          });
        }
        if (link) {
          formData.append('link', link);
        }
        await ticketService.addHistory(ticketId, formData, isAdmin);
      } else {
        await ticketService.addHistory(ticketId, { description: message }, isAdmin);
      }
      return ticketService.updateStatus(ticketId, { statusId: 2 }, isAdmin);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['ticket-history', variables.ticketId] });
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
    },
  });

  const closeTicketMutation = useMutation({
    mutationFn: ({ ticketId, reason }: { ticketId: number; reason: string }) =>
      ticketService.updateStatus(ticketId, { statusId: 3, closedReason: reason }, isAdmin),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['ticket-history', variables.ticketId] });
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
    },
  });

  const updateReplyTicketCache = (ticketId: number, updater: (ticket: Ticket) => Ticket) => {
    queryClient.setQueryData(
      ['reply-tickets', searchText, statusFilter, priorityFilter, sortBy, linkedTicketId, isAdmin],
      (oldData: any) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          pages: oldData.pages.map((page: any) => ({
            ...page,
            data: page.data.map((ticket: Ticket) =>
              ticket.id === ticketId ? updater(ticket) : ticket
            ),
          })),
        };
      }
    );
  };

  const handleReplySent = async (ticketId: number, message: string, files?: File[], link?: string) => {
    try {
      await replyMutation.mutateAsync({ ticketId, message, files, link });
      updateReplyTicketCache(ticketId, (ticket) =>
        ticket.status === 'Open' ? { ...ticket, status: 'In Progress' } : ticket
      );
    } catch (err: any) {
      const errMsg = err.response?.data?.error?.message || err.message || 'Failed to send reply';
      toast.error(errMsg);
    }
  };

  const handleCloseTicketConfirm = async (ticketId: number, reason: string) => {
    try {
      await closeTicketMutation.mutateAsync({ ticketId, reason });
      updateReplyTicketCache(ticketId, (ticket) => ({
        ...ticket,
        status: 'Closed',
        closedReason: reason,
      }));
      toast.success('Ticket closed successfully!');
    } catch (err: any) {
      const errMsg = err.response?.data?.error?.message || err.message || 'Failed to close ticket';
      toast.error(errMsg);
    }
  };

  const loadedTickets = useMemo(
    () => data?.pages.flatMap((page) => page.data) ?? [],
    [data]
  );

  const activeTicket = useMemo(
    () => resolveActiveTicket(loadedTickets, activeTicketId),
    [loadedTickets, activeTicketId]
  );

  const currentActiveId = activeTicket?.id ?? null;

  const handleSelectTicket = (ticketId: number) => {
    setActiveTicketId(ticketId);

    if (ticketIdParam) {
      setSearchParams({});
    }
  };

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    const target = event.currentTarget;
    const isNearBottom = target.scrollHeight - target.scrollTop <= target.clientHeight + 50;

    if (isNearBottom && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  return (
    <div className="h-full flex flex-col gap-4 overflow-hidden">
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

      <div className="flex-1 flex gap-4 min-h-0">
        <div
          onScroll={handleScroll}
          className="w-80 flex flex-col gap-3 overflow-y-auto pr-1 shrink-0"
        >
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
