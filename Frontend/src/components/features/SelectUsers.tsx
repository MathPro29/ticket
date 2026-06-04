import React from 'react';
import { Select } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { userService } from '@/services';
import type { AdminUser } from '@/api/user.api';

interface SelectUsersProps {
  value?: number;
  onChange?: (value: number) => void;
}

const SelectUsers: React.FC<SelectUsersProps> = ({ value, onChange }) => {
  const { data: users = [], isLoading } = useQuery<AdminUser[]>({
    queryKey: ['admin-users'],
    queryFn: () => userService.listAdminUsers(),
  });

  return (
    <Select
      placeholder="Select User"
      showSearch
      loading={isLoading}
      value={value}
      onChange={onChange}
      filterOption={(input, option) =>
        String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
      }
      options={users.map((user) => ({
        value: user.id,
        label: `${user.firstName} ${user.lastName} (${user.email})`,
      }))}
    />
  );
};

export default SelectUsers;
