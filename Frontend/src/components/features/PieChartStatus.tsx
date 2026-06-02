import { Pie } from "@ant-design/plots";


const PieChart = () => {
  const data = [
    { type: "Open", value: 27 },
    { type: "In Progress", value: 25 },
    { type: "Closed", value: 30 },
  ];

  const total = data.reduce((sum, d) => sum + d.value, 0);

  const config = {
    data,
    angleField: "value",
    colorField: "type",
    // use status colors by css class name at index.css
    color: data.map((d) => `var(--status-${d.type.toLowerCase().replace(/\s+/g, "-")})`),
    radius: 0.85,
    innerRadius: 0.65,
    height: 220,
    // ซ่อน legend ของ lib (จะ render เองด้านล่าง)
    legend: false as const,
    // ปิด label บนตัว chart เพื่อความสะอาด
    label: false as const,
    // hover: เน้นเฉพาะชิ้นที่เลือก
    state: {
      active: { stroke: "#fff", lineWidth: 2 },
      inactive: { opacity: 0.35 },
    },
    // ปิดการคลิกที่ slice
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

      {/* Custom Legend ด้านล่าง */}
      <div className="flex justify-center gap-5 mt-4 flex-wrap">
        {data.map((item) => (
          <div key={item.type} className="flex items-center gap-2">
            <span
              className="inline-block w-3 h-3 rounded-full"
              style={{backgroundColor: `var(--status-${item.type.toLowerCase().replace(/\s+/g, "-")})` }}
            />
            <span className="text-sm text-gray-600">
              {item.type}{" "}
              <span className="font-semibold text-gray-800">
                {Math.round((item.value / total) * 100)}%
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PieChart;