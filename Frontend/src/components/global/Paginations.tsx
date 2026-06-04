import { Pagination } from 'antd';
import type { Table } from "@tanstack/react-table";

interface PaginationsProps<TData> {
  table: Table<TData>;
}

export default function Paginations<TData>({ table }: PaginationsProps<TData>) {
  const { pageIndex, pageSize } = table.getState().pagination;
  const total = table.getFilteredRowModel().rows.length;

  return (
    <div className="flex justify-end pt-3 pr-4 pb-3">
      <Pagination
        current={pageIndex + 1}
        pageSize={pageSize}
        total={total}
        showTotal={(t) => `Total ${t} items`}
        onChange={(page, size) => {
          table.setPageIndex(page - 1);
          table.setPageSize(size);
        }}
        showSizeChanger
        showQuickJumper={false}
        pageSizeOptions={[10, 20, 30, 50]}
      />
    </div>
  );
}