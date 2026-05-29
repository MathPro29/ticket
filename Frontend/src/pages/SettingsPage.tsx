import { Card, Typography } from 'antd';

const { Title, Text } = Typography;

export function SettingsPage() {
  return (
    <Card className="shadow-sm">
      <Title level={2} className="!mb-4">ตั้งค่าระบบ (Settings)</Title>
      <Text>ตั้งค่าระบบและผู้ใช้งานทั่วไป</Text>
    </Card>
  );
}
