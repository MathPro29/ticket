import React from 'react';
import { Input, Select, Button } from 'antd';
import { CalendarOutlined, FilterOutlined, SearchOutlined, RedoOutlined } from '@ant-design/icons';

// ===== ประเภทข้อมูล Props ของ Filtersbar =====
interface FiltersbarProps {
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onSortChange: (value: string) => void;
  onPriorityChange: (value: string) => void;
  setCurrentPage?: (page: number) => void;
  currentPage?: number;
  statusFilter: string;
  priorityFilter: string;
  sortBy: string;
  searchText: string;
}

// ===== ตัวเลือกสถานะตั๋ว พร้อมจุดสี =====
const statusOptions = [
  { value: 'all', label: <span>All Statuses</span> },
  {
    value: 'Open',
    label: (
      <span className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-[#ff3d89]" />
        Open
      </span>
    ),
  },
  {
    value: 'In Progress',
    label: (
      <span className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-[#1890ff]" />
        In Progress
      </span>
    ),
  },
  {
    value: 'Closed',
    label: (
      <span className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-[#00be8f]" />
        Closed
      </span>
    ),
  },
];

// ===== ตัวเลือความสำคัญตั๋ว=====
const priorityOptions = [
  { value: 'all', label: <span>All Priority</span> },
  {
    value: 'Low',
    label: (
      <span className="flex items-center gap-2">
        Low
      </span>
    ),
  },
  {
    value: 'Medium',
    label: (
      <span className="flex items-center gap-2">
        Medium
      </span>
    ),
  },
  {
    value: 'High',
    label: (
      <span className="flex items-center gap-2">
        High
      </span>
    ),
  },
];



// ===== ตัวเลือกเรียงลำดับรายการตั๋ว =====
const sortOptions = [
  { value: 'latest', label: 'Latest first' },
  { value: 'earliest', label: 'Earliest first' },
];

// ===== Component แถบค้นหา กรองสถานะ และเรียงลำดับ =====
const Filtersbar: React.FC<FiltersbarProps> = ({
  searchText,
  onSearchChange,
  statusFilter,
  onStatusChange,
  sortBy,
  onSortChange,
  priorityFilter,
  onPriorityChange,
}) => {
  return (
    <div className="flex items-center gap-3 w-full">
      {/* ===== ช่องค้นหาตั๋ว ===== */}
      <Input
        placeholder="Search by ID, title, or customer..."
        prefix={<SearchOutlined className="text-gray-400 mr-1" />}
        value={searchText}
        onChange={(e) => onSearchChange(e.target.value)}
        className="flex-1 min-w-[220px] flex items-center bg-gray-50 hover:bg-gray-100 focus-within:bg-white border-gray-200 focus-within:border-[#4e56c0] focus-within:shadow-sm py-1.5 px-4 rounded-lg"
        allowClear
      />

      {/* ===== ตัวกรองสถานะ ===== */}
      <Select
        value={statusFilter}
        onChange={onStatusChange}
        className="w-44 h-9"
        popupClassName="rounded-lg shadow-lg border border-gray-100"
        suffixIcon={<FilterOutlined className="text-gray-400" />}
        style={{ borderRadius: '8px' }}
        options={statusOptions}
      />

      {/* ===== ตัวกรองความสำคัญ ===== */}
      <Select
        value={priorityFilter}
        onChange={onPriorityChange}
        className="w-44 h-9"
        popupClassName="rounded-lg shadow-lg border border-gray-100"
        suffixIcon={<FilterOutlined className="text-gray-400" />}
        style={{ borderRadius: '8px' }}
        options={priorityOptions}
      />

      {/* ===== ตัวเลือกเรียงลำดับ ===== */}
      <Select
        value={sortBy}
        onChange={onSortChange}
        className="w-40 h-9"
        popupClassName="rounded-lg shadow-lg border border-gray-100"
        suffixIcon={<CalendarOutlined className="text-gray-400" />}
        style={{ borderRadius: '8px' }}
        options={sortOptions}
      />

      {/* ===== Reset button ===== */}
      <Button
        type="default"
        onClick={() => {
          onSearchChange('');
          onStatusChange('all');
          onSortChange('latest');
          onPriorityChange('all');
        }}
        icon={<RedoOutlined />}
        className="reset-btn h-9 w-28 bg-red-500 hover:bg-red-600 text-white rounded-lg"
      >
        Reset
      </Button>
    </div>
  );
};

export default Filtersbar;
