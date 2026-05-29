import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { toast } from 'react-toastify';
import { useNavigate, Link } from 'react-router-dom';
import { Input, Button, Card, Typography, Checkbox } from 'antd';
import { UserOutlined, PhoneOutlined, MailOutlined, LockOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Title, Text } = Typography;

export function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      password: '',
      confirmPassword: '',
      agreeToTerms: false,
    },
  });

  const password = watch('password');

  const onSubmit = async (data: any) => {
    try {
      setLoading(true);
      if (Object.values(data).every((value) => value !== '' && value !== null)) {
        const { confirmPassword, ...payload } = data;

        const res = await axios.post(import.meta.env.VITE_API_BASE_URL + '/auth/register', {
          ...payload,
        });

        if (res.status === 201 || res.status === 200 || res.data?.status === 'ok') {
          toast.success('สมัครสมาชิกสำเร็จ');
          reset();
          setTimeout(() => {
            navigate('/login');
          }, 1000);
        } else {
          toast.error(res.data?.error || 'สมัครสมาชิกไม่สำเร็จ');
        }
      } else {
        toast.error('กรุณากรอกข้อมูลให้ครบถ้วน');
      }
    } catch (error: any) {
      const errorMsg =
        error.response?.data?.error ||
        error.response?.data?.message ||
        'เกิดข้อผิดพลาดในการเชื่อมต่อ';
      toast.error(errorMsg);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[500px] mx-auto my-[40px] px-4">

      <Card className="shadow-md rounded-lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

          <div className="text-center mb-6">
            <Title level={2} className="!mb-1">
              Create an Account
            </Title>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
              <Controller
                name="firstName"
                control={control}
                rules={{ required: 'Please enter your first name' }}
                render={({ field }) => (
                  <Input
                    {...field}
                    size="large"
                    placeholder="First Name"
                    prefix={<UserOutlined className="text-gray-400" />}
                    status={errors.firstName ? 'error' : ''}
                  />
                )}
              />
              {errors.firstName && (
                <span className="text-red-500 text-xs mt-1 block">
                  {errors.firstName.message}
                </span>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
              <Controller
                name="lastName"
                control={control}
                rules={{ required: 'Please enter your last name' }}
                render={({ field }) => (
                  <Input
                    {...field}
                    size="large"
                    placeholder="Last Name"
                    prefix={<UserOutlined className="text-gray-400" />}
                    status={errors.lastName ? 'error' : ''}
                  />
                )}
              />
              {errors.lastName && (
                <span className="text-red-500 text-xs mt-1 block">
                  {errors.lastName.message}
                </span>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
            <Controller
              name="phoneNumber"
              control={control}
              rules={{
                required: 'Please enter your phone number',
                pattern: {
                  value: /^[0-9]+$/,
                  message: 'Please enter only numbers',
                },
                maxLength: {
                  value: 10,
                  message: 'Phone number must be at most 10 digits',
                },
                minLength: {
                  value: 8,
                  message: 'Phone number must be at least 8 digits',
                },
              }}
              render={({ field }) => (
                <Input
                  {...field}
                  size="large"
                  placeholder="Phone Number"
                  prefix={<PhoneOutlined className="text-gray-400" />}
                  status={errors.phoneNumber ? 'error' : ''}
                />
              )}
            />
            {errors.phoneNumber && (
              <span className="text-red-500 text-xs mt-1 block">
                {errors.phoneNumber.message}
              </span>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <Controller
              name="email"
              control={control}
              rules={{
                required: 'Please enter your email',
                pattern: {
                  value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                  message: 'Please enter a valid email address',
                },
              }}
              render={({ field }) => (
                <Input
                  {...field}
                  size="large"
                  placeholder="examples@email.com"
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
                required: 'Please enter your password',
                minLength: {
                  value: 8,
                  message: 'Password must be at least 8 characters long',
                },
              }}
              render={({ field }) => (
                <Input.Password
                  {...field}
                  size="large"
                  placeholder="Password (at least 8 characters)"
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

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
            <Controller
              name="confirmPassword"
              control={control}
              rules={{
                required: 'Please enter your password',
                validate: (value) => value === password || 'Password does not match',
              }}
              render={({ field }) => (
                <Input.Password
                  {...field}
                  size="large"
                  placeholder="Confirm Password"
                  prefix={<LockOutlined className="text-gray-400" />}
                  status={errors.confirmPassword ? 'error' : ''}
                />
              )}
            />
            {errors.confirmPassword && (
              <span className="text-red-500 text-xs mt-1 block">
                {errors.confirmPassword.message}
              </span>
            )}
          </div>
          
          {/* agree to terms and conditions */}
          <div className="flex items-center">
            <Controller
              name="agreeToTerms"
              control={control}
              rules={{
                required: 'Please agree to the terms and conditions',
              }}
              render={({ field: { value, onChange, ...rest } }) => (
                <Checkbox
                  {...rest}
                  checked={!!value}
                  onChange={(e) => onChange(e.target.checked)}
                >
                  I agree to Terms and Conditions
                </Checkbox>
              )}
            />
          </div>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={loading}
            className="mt-6"
          >
            Register
          </Button>
          <div className="text-center mb-6">
        <Text type="secondary">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-500 hover:text-blue-600">
            Login
          </Link>
        </Text>
      </div>
        </form>
      </Card>
    </div>
  );
}
