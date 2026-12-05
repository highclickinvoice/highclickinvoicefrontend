import { useState } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiMail, FiLock } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import AuthLayout from '../../layouts/AuthLayout';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { email as emailValidator, required } from '../../utils/validators';

const Login = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const from = location.state?.from?.pathname || '/';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: 'highclickinvoice@gmail.com',
      password: 'Admin@1234'
    },
  });

  if (isAuthenticated) return <Navigate to={from} replace />;

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const result = await login(data);
      if (result.success) {
        toast.success('Welcome back!');
        navigate(from, { replace: true });
      } else {
        toast.error(result.message || 'Invalid email or password.');
      }
    } catch {
      toast.error('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="w-full max-w-md"
      >
        {/* Header */}
        <div className="mb-8 text-center lg:text-left">
          <div className="inline-flex items-center gap-3 mb-6 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">IQ</span>
            </div>
            <span className="font-bold text-gray-900 text-lg">InvoiceQ</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Sign in to your account</h2>
          <p className="text-sm text-gray-500">Enter your credentials to access the dashboard</p>
        </div>

        {/* Card */}
        <div className="card p-7">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            <Input
              label="Email Address"
              type="email"
              placeholder="you@company.com"
              icon={<FiMail size={15} />}
              required
              error={errors.email?.message}
              {...register('email', {
                validate: (v) => required(v) === true ? emailValidator(v) : required(v),
              })}
            />

            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
              icon={<FiLock size={15} />}
              required
              error={errors.password?.message}
              {...register('password', {
                validate: (v) => required(v),
              })}
            />

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-border text-primary-500 focus:ring-primary-300 focus:ring-2 cursor-pointer"
                />
                <span className="text-sm text-gray-600">Remember me</span>
              </label>
              <button
                type="button"
                className="text-sm text-primary-500 hover:text-primary-700 font-medium transition-colors"
              >
                Forgot password?
              </button>
            </div>

            <Button
              type="submit"
              fullWidth
              loading={loading}
              size="lg"
            >
              Sign In
            </Button>
          </form>

          <div className="mt-5 pt-5 border-t border-border">
            <p className="text-xs text-gray-400 text-center">
              Demo credentials are pre-filled. Click{' '}
              <span className="font-medium text-gray-600">Sign In</span> to continue.
            </p>
          </div>
        </div>

        <p className="text-xs text-gray-400 text-center mt-5">
          &copy; {new Date().getFullYear()} InvoiceQ. All rights reserved.
        </p>
      </motion.div>
    </AuthLayout>
  );
};

export default Login;
