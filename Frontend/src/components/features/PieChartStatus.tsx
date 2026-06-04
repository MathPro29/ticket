import { Pie } from "@ant-design/plots";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/store";
import { dashboardService } from "@/services";

const PieChart = () => {
  const roles = useAuthStore((state) => state.roles);
  const isAdmin = roles.includes('admin') || roles.includes('superadmin');

  const { data: metrics } = useQuery({
    queryKey: ['dashboard-metrics', isAdmin],
    queryFn: () => dashboardService.getSummary(isAdmin),
  });

  const data = [
    { type: "Open", value: Number(metrics?.totalOpenTickets ?? 0) },
    { type: "In Progress", value: Number(metrics?.totalPendingTickets ?? 0) },
    { type: "Closed", value: Number(metrics?.totalClosedTickets ?? 0) },
  ];

  const total = data.reduce((sum, d) => sum + d.value, 0);

  const config = {
    data,
    angleField: "value",
    colorField: "type",
    color: data.map((d) => `var(--status-${d.type.toLowerCase().replace(/\s+/g, "-")})`),
    radius: 0.85,
    innerRadius: 0.65,
    height: 220,
    legend: false as const,
    label: false as const,
    state: {
      active: { stroke: "#fff", lineWidth: 2 },
      inactive: { opacity: 0.35 },
    },
    interaction: {
      elementSelect: false,
    },
    tooltip: {
      title: "type",
    },
  };

  return (
    <div className="w-full p-2">
      <h3 className="text-base font-semibold text-gray-800 mb-3 text-start">
        Ticket Status Overview
      </h3>

      <Pie {...config} />

      <div className="flex justify-center gap-5 mt-4 flex-wrap">
        {data.map((item) => (
          <div key={item.type} className="flex items-center gap-2">
            <span
              className="inline-block w-3 h-3 rounded-full"
              style={{ backgroundColor: `var(--status-${item.type.toLowerCase().replace(/\s+/g, "-")})` }}
            />
            <span className="text-sm text-gray-600">
              {item.type}{" "}
              <span className="font-semibold text-gray-800">
                {total > 0 ? `${Math.round((item.value / total) * 100)}%` : "0%"}
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PieChart;
