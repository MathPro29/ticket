
import { Input } from 'antd'
import { SearchOutlined } from '@ant-design/icons'

const Searchbar = () => {
  return (
            <Input
              placeholder="Search anything..."
              prefix={<SearchOutlined className="text-gray-400 mr-1" />}
              className="w-96 focus-within:w-110 transition-all duration-300 hidden sm:flex items-center ml-4 bg-gray-50 hover:bg-gray-100 focus-within:bg-white border-gray-200 focus-within:border-[#6647f0] focus-within:shadow-sm rounded-full py-1.5 px-4"
            />
  )
}

export default Searchbar