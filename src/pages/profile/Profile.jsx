import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiUser, FiLock, FiMail, FiPhone } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { required, passwordStrength } from '../../utils/validators';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [profileSaving, setProfileSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  const { register: regProfile, handleSubmit: handleProfile, formState: { errors: profileErrors, isDirty: profileDirty } } = useForm({
    defaultValues: { name: user?.name, email: user?.email, phone: '' },
  });

  const { register: regPwd, handleSubmit: handlePwd, reset: resetPwd, watch: watchPwd, formState: { errors: pwdErrors } } = useForm();

  const onSaveProfile = async (data) => {
    setProfileSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    updateUser({ name: data.name });
    toast.success('Profile updated');
    setProfileSaving(false);
  };

  const onChangePassword = async (data) => {
    setPasswordSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    toast.success('Password changed successfully');
    resetPwd();
    setPasswordSaving(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900">My Profile</h2>
        <p className="text-sm text-gray-400 mt-0.5">Manage your account information</p>
      </div>

      {/* Profile Card */}
      <Card>
        <div className="flex items-center gap-4 mb-6 pb-5 border-b border-border">
          <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
            {user?.name?.charAt(0)}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-lg">{user?.name}</h3>
            <p className="text-sm text-gray-400">{user?.email}</p>
            <span className="inline-block mt-1 text-xs bg-primary-100 text-primary-600 px-2.5 py-0.5 rounded-full font-medium">
              {user?.role}
            </span>
          </div>
        </div>

        <form onSubmit={handleProfile(onSaveProfile)} className="space-y-4">
          <h4 className="font-semibold text-gray-800">Personal Information</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              icon={<FiUser size={14} />}
              required
              error={profileErrors.name?.message}
              {...regProfile('name', { validate: required })}
            />
            <Input
              label="Email Address"
              type="email"
              icon={<FiMail size={14} />}
              disabled
              hint="Contact admin to change email"
              {...regProfile('email')}
            />
            <Input
              label="Phone"
              icon={<FiPhone size={14} />}
              placeholder="+91 98765 43210"
              {...regProfile('phone')}
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" loading={profileSaving} disabled={!profileDirty}>Save Profile</Button>
          </div>
        </form>
      </Card>

      {/* Change Password */}
      <Card>
        <form onSubmit={handlePwd(onChangePassword)} className="space-y-4">
          <h4 className="font-semibold text-gray-800 flex items-center gap-2">
            <FiLock size={15} className="text-primary-500" />
            Change Password
          </h4>
          <Input
            label="Current Password"
            type="password"
            required
            error={pwdErrors.currentPassword?.message}
            {...regPwd('currentPassword', { validate: required })}
          />
          <Input
            label="New Password"
            type="password"
            required
            hint="Minimum 8 characters"
            error={pwdErrors.newPassword?.message}
            {...regPwd('newPassword', { validate: passwordStrength })}
          />
          <Input
            label="Confirm New Password"
            type="password"
            required
            error={pwdErrors.confirmPassword?.message}
            {...regPwd('confirmPassword', {
              validate: (v) => v === watchPwd('newPassword') || 'Passwords do not match',
            })}
          />
          <div className="flex justify-end">
            <Button type="submit" loading={passwordSaving} variant="secondary">Change Password</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default Profile;
