import { Pagination } from 'antd'
import { PAGINATION } from '../../constants'

type PaginationsProps = {
  currentPage: number;
  total: number;
  pageSize?: number;
  onChange: (page: number, pageSize: number) => void;
};

export const Paginations = ({
  currentPage,
  total,
  pageSize = PAGINATION.DEFAULT_PAGE_SIZE,
  onChange,
}: PaginationsProps) => {
  const startIndex = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, total);

  return (
    <>
     {/* Pagination */}
        <div className="flex justify-between items-center mt-4">
          <span className="text-sm text-gray-500">
            Showing {startIndex} - {endIndex} of {total} tickets
          </span>
          <Pagination
            current={currentPage}
            total={total}
            pageSize={pageSize}
            onChange={onChange}
            size="small"
            showSizeChanger={false}
            showTotal={(total) => (
              <span className="text-sm text-gray-500">
                Total {total} items
              </span>
            )}
          />
        </div>
      </>
  )
}

export default Paginations
