import { useNavigate } from 'react-router-dom';
import { Button, Result } from 'antd';
import { motion } from 'motion/react';
import { ROUTES } from '@/constants';

/**
 * 403 Forbidden Page
 */
export function ForbiddenPage() {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="flex items-center justify-center min-h-[60vh]"
    >
      <Result
        status="403"
        title="403"
        subTitle="คุณไม่มีสิทธิ์ในการเข้าถึงหน้านี้ กรุณาติดต่อผู้ดูแลระบบ"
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
  );
}
