import { useNavigate } from 'react-router-dom';
import { Button, Result } from 'antd';
import { motion } from 'motion/react';
import { ROUTES } from '@/constants';

/**
 * 404 Not Found Page
 * แสดงเป็นหน้าเต็มจอ ไม่ใช้ Admin Layout
 */
export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div
      className="flex items-center justify-center"
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f5f5f5 0%, #F0EDFF 100%)',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        style={{
          background: '#ffffff',
          borderRadius: 16,
          padding: '48px 40px',
          boxShadow: '0 8px 32px rgba(102, 71, 240, 0.08)',
          maxWidth: 480,
          width: '100%',
          margin: '0 16px',
          textAlign: 'center',
        }}
      >
        <Result
          status="404"
          title="404"
          subTitle="หน้าที่คุณกำลังมองหาอาจถูกลบ เปลี่ยนชื่อ หรือไม่มีอยู่ในระบบ"
          extra={
            <div className="flex gap-4 justify-center">
              <Button type="primary" onClick={() => navigate(ROUTES.DASHBOARD)}>
                กลับหน้าแดชบอร์ด
              </Button>
              <Button onClick={() => navigate(-1)}>
                ย้อนกลับ
              </Button>
            </div>
          }
        />
      </motion.div>
    </div>
  );
}
