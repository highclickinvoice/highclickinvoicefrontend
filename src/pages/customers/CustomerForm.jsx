import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { required, email, phone, gstin } from '../../utils/validators';

const STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
].map((s) => ({ value: s, label: s }));

const CustomerForm = ({ isOpen, onClose, onSubmit, customer }) => {
  const isEdit = !!customer;
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  useEffect(() => {
    if (isOpen) {
      reset(customer || { country: 'India' });
    }
  }, [isOpen, customer, reset]);

  const handleFormSubmit = async (data) => {
    await onSubmit(data);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Customer' : 'Add New Customer'}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
          <Button type="button" onClick={handleSubmit(handleFormSubmit)} loading={isSubmitting}>
            {isEdit ? 'Save Changes' : 'Add Customer'}
          </Button>
        </>
      }
    >
      <form className="space-y-4" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Full Name"
            placeholder="John Doe"
            required
            error={errors.name?.message}
            {...register('name', { validate: required })}
          />
          <Input
            label="Email Address"
            type="email"
            placeholder="john@example.com"
            error={errors.email?.message}
            {...register('email', { validate: email })}
          />
          <Input
            label="Phone Number"
            placeholder="+91 98765 43210"
            error={errors.phone?.message}
            {...register('phone', { validate: phone })}
          />
          <Input
            label="GSTIN"
            placeholder="33AAAAA0000A1Z5"
            error={errors.gstin?.message}
            {...register('gstin', { validate: gstin })}
          />
          <Input
            label="PAN"
            placeholder="AAAAA0000A"
            error={errors.pan?.message}
            {...register('pan')}
          />
        </div>

        <div className="border-t border-border pt-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Address</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Address Line"
              placeholder="Street address"
              containerClassName="sm:col-span-2"
              {...register('address')}
            />
            <Input
              label="City"
              placeholder="City"
              {...register('city')}
            />
            <Select
              label="State"
              options={STATES}
              placeholder="Select state"
              {...register('state')}
            />
            <Input
              label="PIN Code"
              placeholder="600001"
              {...register('pincode')}
            />
            <Input
              label="Country"
              placeholder="India"
              {...register('country')}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
};

export default CustomerForm;
