import { Table, Tag, Button } from 'antd';
import { ArrowRightOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { useChatStore, useAuthStore } from '@/store';
import { ticketService } from '@/services';
import type { Ticket } from '@/types';
import { sortTicketsByDate } from '@/utils';
import { useNavigate } from 'react-router-dom';

const STATUS_CONFIG: Record<string, string> = {
  Open: '#f43f5e',
  'In Progress': '#3b82f6',
  Closed: '#10b981',
};

const PRIORITY_CONFIG: Record<string, string> = {
  High: '#ef4444',
  Medium: '#f59e0b',
  Low: '#6366f1',
};

const RecentTickets = () => {
  const roles = useAuthStore((state) => state.roles);
  const isAdmin = roles.includes('admin') || roles.includes('superadmin');

  const { data: tickets = [], isLoading } = useQuery<Ticket[]>({
    queryKey: ['recent-tickets', isAdmin],
    queryFn: () => ticketService.listTickets(isAdmin),
  });

  // เอาล่าสุด 5 รายการ
  // sort จาก วันที่เอามา 5 รายการ
  const sortedTickets = sortTicketsByDate(tickets, 'latest');
  const recentData = sortedTickets.slice(0, 5);

  const { setSelectedTicketId, setShowChat } = useChatStore();
  const navigate = useNavigate();

  const handleViewClick = (ticketId: string) => {
  setSelectedTicketId(ticketId);
  setShowChat(true);
  // navigate to chat window
  navigate(`/reply-tickets?ticketId=${ticketId}`);
};

  return (
    <div className="border border-slate-200 rounded-xl bg-white shadow-sm overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-slate-100">
        <h3 className="text-lg font-bold text-slate-800">Recent Tickets</h3>
      </div>
      <div className="p-4">    
        <Table
          dataSource={recentData}
          rowKey="id"
          pagination={false}
          loading={isLoading}
        >
          {/* click เพื่อ map ตามid ไปยังหน้า Chatwindow */}
          <Table.Column
            title="Ticket ID"
            dataIndex="ticketNo"
            key="ticketNo"
            render={(text) => (
              <span className="font-mono font-semibold text-indigo-600/80">{text}</span>
            )}
          />
          <Table.Column
            title="Title"
            dataIndex="title"
            key="title"
            render={(text) => (
              <span className="font-medium text-gray-900">{text}</span>
            )}
          />
          <Table.Column title="Customer" dataIndex="customer" key="customer" />
          <Table.Column title="Category" dataIndex="category" key="category" />
          <Table.Column
            title="Priority"
            dataIndex="priority"
            key="priority"
            render={(priority) => (
              <Tag color={PRIORITY_CONFIG[priority] || 'blue'} className="border-0 rounded-md text-xs">
                {priority}
              </Tag>
            )}
          />
          <Table.Column
            title="Status"
            dataIndex="status"
            key="status"
            render={(status) => (
              <Tag color={STATUS_CONFIG[status] || '#8c8c8c'} className="border-0 rounded-full px-2.5 py-0.5 text-xs font-medium">
                {status}
              </Tag>
            )}
          />
          <Table.Column title="Created At" dataIndex="created_at" key="created_at" />
                  {/* click เพื่อ map ตามid ไปยังหน้าChatwindow */}
          <Table.Column 
            title="Action"
            key="action"
            render={(record) => (
              <Button
                type="link"
                onClick={() => {
                  handleViewClick(record.id);
                }}
              >
                <ArrowRightOutlined />
              </Button>
            )}
          />
        </Table>
      </div>
    </div>
  );
};

export default RecentTickets;
