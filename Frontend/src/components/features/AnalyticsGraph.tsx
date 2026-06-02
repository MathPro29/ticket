import { Line } from '@ant-design/plots';

const AnalyticsGraph = () => {
  const data = [
    { day: 'Mon', value: 12 },
    { day: 'Tue', value: 19 },
    { day: 'Wed', value: 15 },
    { day: 'Thu', value: 25 },
    { day: 'Fri', value: 22 },
    { day: 'Sat', value: 10 },
    { day: 'Sun', value: 8 },
  ];

  const config = {
    data,
    xField: 'day',
    yField: 'value',
    height: 240,
    point: {
      shapeField: 'circle',
      sizeField: 4,
    },
    interaction: {
      tooltip: {
        marker: false,
      },
    },
    style: {
      lineWidth: 2,
    },
  };

  return (
    <div className="w-full p-2">
      <div className='flex justify-between items-center'>
        <h3 className="text-base font-semibold text-gray-800 mb-4">Ticket Analytics</h3>
        <select className='border rounded-lg px-2 py-1' name="" id="">
          <option value="">Week</option>
          <option value="">Month</option>
          <option value="">Year</option>
        </select>
      </div>
      <Line {...config} />
    </div>
  );
};

export default AnalyticsGraph;
