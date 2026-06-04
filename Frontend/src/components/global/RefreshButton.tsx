
import { Button } from 'antd';
import { RedoOutlined } from '@ant-design/icons';

// refresh this components

interface RefreshButtonProps {
  onClick: () => void;
}

const RefreshButton = ({ onClick }: RefreshButtonProps) => {
  return (
    <Button
          type="default"
          id="chat-refresh-btn"
          icon={<RedoOutlined />}
          onClick={onClick}
          className="rounded-lg font-medium"
        >
          Refresh
        </Button>
  )
}

export default RefreshButton