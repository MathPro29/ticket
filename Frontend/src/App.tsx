import { BrowserRouter } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { AppRoutes } from '@/routes';
import { ToastContainer } from 'react-toastify';

export default function App() {
  return (
    <ConfigProvider>
      <BrowserRouter>
        <AppRoutes />
        <ToastContainer />
      </BrowserRouter>
    </ConfigProvider>
  );
}
