import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { FiPlus, FiEdit2, FiTrash2, FiUserCheck } from "react-icons/fi";
import { useApp } from "../../context/AppContext";
import { formatDate } from "../../utils/formatters";
import { filterSearch, paginate } from "../../utils/helpers";
import { required, email } from "../../utils/validators";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import Badge from "../../components/common/Badge";
import Input from "../../components/common/Input";
import Select from "../../components/common/Select";
import Modal from "../../components/common/Modal";
import SearchBox from "../../components/common/SearchBox";
import Pagination from "../../components/common/Pagination";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import EmptyState from "../../components/common/EmptyState";

const ROLES = ["Admin", "Manager", "Staff"].map((r) => ({
  value: r,
  label: r,
}));

const UserForm = ({ isOpen, onClose, onSubmit, user }) => {
  const isEdit = !!user;
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  useState(() => {
    if (isOpen) reset(user || { role: "Staff", status: "Active" });
  });

  const handle = async (data) => {
    await onSubmit(data);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit User" : "Add User"}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(handle)} loading={isSubmitting}>
            {isEdit ? "Save" : "Add User"}
          </Button>
        </>
      }
    >
      <form className="space-y-3" noValidate>
        <Input
          label="Full Name"
          required
          error={errors.name?.message}
          defaultValue={user?.name}
          {...register("name", { validate: required })}
        />
        <Input
          label="Email"
          type="email"
          required
          error={errors.email?.message}
          defaultValue={user?.email}
          {...register("email", {
            validate: (v) => (required(v) === true ? email(v) : required(v)),
          })}
        />
        <Select
          label="Role"
          options={ROLES}
          defaultValue={user?.role || "Staff"}
          {...register("role")}
        />
        {!isEdit && (
          <Input
            label="Password"
            type="password"
            required
            error={errors.password?.message}
            {...register("password", { validate: required })}
          />
        )}
      </form>
    </Modal>
  );
};

const Users = () => {
  const { users, usersLoading, addUser, updateUser, deleteUser } = useApp();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [formOpen, setFormOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(
    () => filterSearch(users, search, ["name", "email", "role"]),
    [users, search],
  );
  const paginated = useMemo(
    () => paginate(filtered, page, perPage),
    [filtered, page, perPage],
  );

  const handleAdd = async (data) => {
    // api.js interceptor already shows a toast on failure; rethrow so the
    // modal (UserForm) knows not to close itself.
    await addUser(data);
    toast.success("User added");
  };

  const handleEdit = async (data) => {
    await updateUser(editUser.id, data);
    toast.success("User updated");
    setEditUser(null);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteUser(deleteId);
      toast.success("User deleted");
      setDeleteId(null);
    } catch (err) {
      // api.js interceptor already shows a toast for the error
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Users</h2>
          <p className="text-sm text-gray-400 mt-0.5">{users.length} users</p>
        </div>
        <Button onClick={() => setFormOpen(true)} icon={<FiPlus size={15} />}>
          Add User
        </Button>
      </div>

      <Card className="!p-0 overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 px-5 py-4 border-b border-border">
          <SearchBox
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search users..."
            className="w-full sm:w-64"
          />
          <p className="text-xs text-gray-400 sm:ml-auto">
            {filtered.length} results
          </p>
        </div>

        {usersLoading ? (
          <div className="px-5 py-10 text-center text-sm text-gray-400">
            Loading users…
          </div>
        ) : paginated.length === 0 ? (
          <EmptyState icon={<FiUserCheck />} title="No users found" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    {[
                      "User",
                      "Role",
                      "Status",
                      "Last Login",
                      "Created",
                      "Actions",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((u, i) => (
                    <motion.tr
                      key={u.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.04 }}
                      className="border-b border-border/60 hover:bg-hover transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-primary flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                            {u.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {u.name}
                            </p>
                            <p className="text-xs text-gray-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge status={u.role} />
                      </td>
                      <td className="px-4 py-3">
                        <Badge status={u.status} />
                      </td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                        {u.lastLogin === "-" ? "—" : formatDate(u.lastLogin)}
                      </td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setEditUser(u);
                              setFormOpen(true);
                            }}
                            className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                          >
                            <FiEdit2 size={14} />
                          </button>
                          <button
                            onClick={() => setDeleteId(u.id)}
                            className="p-1.5 text-gray-400 hover:text-danger hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={page}
              totalPages={Math.ceil(filtered.length / perPage)}
              perPage={perPage}
              totalItems={filtered.length}
              onPageChange={setPage}
              onPerPageChange={(v) => {
                setPerPage(v);
                setPage(1);
              }}
            />
          </>
        )}
      </Card>

      <UserForm
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditUser(null);
        }}
        onSubmit={editUser ? handleEdit : handleAdd}
        user={editUser}
      />
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete User"
        message="Are you sure you want to delete this user?"
      />
    </div>
  );
};

export default Users;
