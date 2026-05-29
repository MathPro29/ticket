import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { toast } from 'react-toastify';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '@/store';
import { Input, Button, Checkbox, Card, Typography } from 'antd';
import { MailOutlined, LockOutlined } from '@ant-design/icons';
import axios from 'axios';

import { ROLE_PERMISSIONS } from '@/constants';

const { Title, Text } = Typography;

export function LoginPage() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (data: any) => {
    try {
      setLoading(true);

      if (!data.email || !data.password) {
        toast.error('Please fill in all fields');
        return;
      }

      let res;
      try {
        res = await axios.post(import.meta.env.VITE_API_BASE_URL + '/admin/login', {
          email: data.email,
          password: data.password,
        });
      } catch (err: any) {
        toast.error(err?.response?.data?.error?.message || 'Invalid username or password');
        return;
      }

      if (!res.data || !res.data.success) {
        toast.error(res?.data?.error?.message || 'Invalid username or password');
        return;
      }

      const { accessToken: token, role } = res.data.data;
      if (!token) {
        toast.error('Token not found in login response');
        return;
      }

      // Fetch user profile info
      const meUrl = role === 'admin' || role === 'superadmin'
        ? import.meta.env.VITE_API_BASE_URL + '/admin/me'
        : import.meta.env.VITE_API_BASE_URL + '/auth/me';

      const meRes = await axios.get(meUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!meRes.data || !meRes.data.success) {
        toast.error('Failed to retrieve user profile');
        return;
      }

      const userData = meRes.data.data;
      const userRole = userData.role || role;
      const userPermissions = ROLE_PERMISSIONS[userRole] || [];

      const userObj = {
        id: String(userData.id),
        username: userData.email,
        email: userData.email,
        fullName: `${userData.firstName} ${userData.lastName}`,
        status: 'active' as const,
        roles: [{ id: userRole, name: userRole, permissions: userPermissions }],
        permissions: userPermissions,
        createdAt: userData.createdAt,
        updatedAt: userData.updatedAt,
      };

      // Set auth in store
      useAuthStore.getState().setAuth({
        accessToken: token,
        user: userObj,
      });

      toast.success('Login success');
      navigate('/dashboard');
    } catch (error: any) {
      const errorMsg =
        error.response?.data?.error?.message ||
        error.response?.data?.message ||
        'Cannot connect to server';
      toast.error(errorMsg);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[420px] mx-auto my-[80px] px-4">
      <div className="text-center mb-6">
        <Title level={2} className="!mb-1">
          Admin Login
        </Title>
      </div>

      <Card className="shadow-md rounded-lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <Controller
              name="email"
              control={control}
              rules={{
                required: 'Please fill in the email',
                pattern: {
                  value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                  message: 'Invalid email pattern',
                },
              }}
              render={({ field }) => (
                <Input
                  {...field}
                  size="large"
                  placeholder="example@email.com"
                  prefix={<MailOutlined className="text-gray-400" />}
                  status={errors.email ? 'error' : ''}
                />
              )}
            />
            {errors.email && (
              <span className="text-red-500 text-xs mt-1 block">
                {errors.email.message}
              </span>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <Controller
              name="password"
              control={control}
              rules={{
                required: 'Please fill in the password',
              }}
              render={({ field }) => (
                <Input.Password
                  {...field}
                  size="large"
                  placeholder="Password"
                  prefix={<LockOutlined className="text-gray-400" />}
                  status={errors.password ? 'error' : ''}
                />
              )}
            />
            {errors.password && (
              <span className="text-red-500 text-xs mt-1 block">
                {errors.password.message}
              </span>
            )}
          </div>

          <div className="flex items-center">
            <Controller
              name="rememberMe"
              control={control}
              render={({ field: { value, onChange, ...rest } }) => (
                <Checkbox
                  {...rest}
                  checked={value}
                  onChange={(e) => onChange(e.target.checked)}
                >
                  Remember me
                </Checkbox>
              )}
            />
            <div className="text-right ml-auto">
              <Link to="/forgot-password" className="text-sm text-blue-500 hover:text-blue-600">
                Forgot password?
              </Link>
            </div>
          </div>

          <Button
            htmlType="submit"
            size="large"
            block
            loading={loading}
            className="mt-6 bg-[#9B5DE0] hover:bg-[#8B48C7] text-white"
          >
            LOGIN
          </Button>

          <div className="mt-4 text-center">
            <Text>
              Need an account?{' '}
              <Link to="/register" className="text-blue-500 hover:text-blue-600">
                Register Now
              </Link>
            </Text>
          </div>
        </form>
      </Card>
    </div>
  );
}
