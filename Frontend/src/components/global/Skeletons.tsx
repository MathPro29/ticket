import { Skeleton, Card } from 'antd';

export function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="shadow-sm">
            <Skeleton active title={{ width: '40%' }} paragraph={{ rows: 1, width: '60%' }} />
          </Card>
        ))}
      </div>

      {/* Charts / Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <Card className="shadow-sm">
            <Skeleton active title={{ width: '30%' }} paragraph={{ rows: 6 }} />
          </Card>
        </div>
        <div>
          <Card className="shadow-sm">
            <Skeleton active title={{ width: '30%' }} paragraph={{ rows: 6 }} />
          </Card>
        </div>
      </div>

      {/* Bottom Table Skeleton */}
      <Card className="shadow-sm">
        <Skeleton active title={{ width: '20%' }} paragraph={{ rows: 4 }} />
      </Card>
    </div>
  );
}

export function TableSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Card className="shadow-sm">
        <div className="flex flex-wrap gap-4">
          <Skeleton.Button active size="large" style={{ width: 220 }} />
          <Skeleton.Button active size="large" style={{ width: 150 }} />
          <Skeleton.Button active size="large" style={{ width: 150 }} />
          <Skeleton.Button active size="large" style={{ width: 80 }} />
        </div>
      </Card>

      <Card className="shadow-sm">
        <Skeleton active paragraph={{ rows: 8 }} />
      </Card>
    </div>
  );
}

export function FormSkeleton() {
  return (
    <Card className="shadow-sm max-w-[600px]">
      <div className="flex flex-col gap-6">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-2">
            <Skeleton active title={{ width: 120 }} paragraph={false} />
            <Skeleton.Input active block size="large" />
          </div>
        ))}
        <div className="flex gap-4 mt-4">
          <Skeleton.Button active size="large" style={{ width: 100 }} />
          <Skeleton.Button active size="large" style={{ width: 80 }} />
        </div>
      </div>
    </Card>
  );
}

export function DetailSkeleton() {
  return (
    <Card className="shadow-sm">
      <div className="flex flex-start gap-6 mb-6">
        <Skeleton.Avatar active size={80} shape="circle" />
        <div className="flex flex-col gap-2 flex-1 justify-center">
          <Skeleton active title={{ width: 200 }} paragraph={{ rows: 1, width: 160 }} />
        </div>
      </div>
      <div className="flex flex-col gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div className="flex gap-4" key={i}>
            <Skeleton active title={{ width: 100 }} paragraph={{ rows: 1, width: 200 }} />
          </div>
        ))}
      </div>
    </Card>
  );
}
