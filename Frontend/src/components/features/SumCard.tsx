import React from 'react'

const SumCard = ({ icon, title, value, color }: { icon: React.ReactNode, title: string, value: number, color: string }) => {
  return (
    <div
      className={`flex justify-between items-center border rounded-2xl p-4 shadow-sm hover:shadow-md transition bg-white w-full`}
    >
      <div className="flex items-center gap-4 w-full relative">
        {/* Icon Area */}

        {/* Move Icon to top right */}
        <div className={`absolute top-0 right-0 p-3 rounded-2xl shadow-sm w-14 h-14 flex items-center justify-center shrink-0 ${color}`}>
          {icon}
        </div>

        {/* Text Area */}
        <div className="text-left flex-1 min-w-0">
          <p className="text-gray-600 text-sm font-medium uppercase tracking-wide">
            {title}
          </p>
          <p className="text-gray-900 text-3xl font-bold truncate mt-1">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}

export default SumCard