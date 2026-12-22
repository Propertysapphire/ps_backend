import { useCallback, useEffect, useState } from 'react'
import {
  AlertCircle,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  RefreshCw,
  Shield,
  UserCheck,
  UserPlus,
  UserX,
  X,
} from 'lucide-react'
import {
  createAdminUser,
  fetchAdminUsers,
  updateAdminUser,
  updateAdminUserStatus,
} from '../../services/api.js'
import { useAuth } from '../auth/authContext.js'
import { useToast } from '../components/ui/toastContext.js'

const INITIAL_FORM = {
  name: '',
  email: '',
  password: '',
  role: 'supervisor',
  is_active: true,
}

export function AdminUsersPage() {
  const { user: currentUser } = useAuth()
  const { showToast } = useToast()

  const [users, setUsers] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [form, setForm] = useState(INITIAL_FORM)
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [togglingId, setTogglingId] = useState(null)

  const loadUsers = useCallback(async (signal) => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchAdminUsers({ skip: 0, limit: 100 }, { signal })
      setUsers(data?.items || [])
      setTotal(data?.total || 0)
    } catch (err) {
      if (signal?.aborted) return
      setError(err?.message || 'Failed to load admin users.')
    } finally {
      if (!signal?.aborted) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    loadUsers(controller.signal)
    return () => controller.abort()
  }, [loadUsers])

  function openCreateModal() {
    setEditingUser(null)
    setForm(INITIAL_FORM)
    setShowPassword(false)
    setFormError('')
    setModalOpen(true)
  }

  function openEditModal(target) {
    setEditingUser(target)
    setForm({
      name: target.name || '',
      email: target.email || '',
      password: '',
      role: target.role || 'supervisor',
      is_active: Boolean(target.is_active),
    })
    setShowPassword(false)
    setFormError('')
    setModalOpen(true)
  }

  async function handleSave(event) {
    event.preventDefault()
    setFormError('')

    const name = form.name.trim()
    const email = form.email.trim().toLowerCase()
    if (name.length < 2) {
      setFormError('Name must be at least 2 characters.')
      return
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError('Please enter a valid email address.')
      return
    }
    if (!editingUser && !form.password) {
      setFormError('Password is required when creating a new account.')
      return
    }

    setIsSaving(true)
    try {
      if (editingUser) {
        const payload = {
          name,
          email,
          role: form.role,
          is_active: form.is_active,
        }
        if (form.password) {
          payload.password = form.password
        }
        await updateAdminUser(editingUser.id, payload)
        showToast('User account updated successfully.', 'success')
      } else {
        await createAdminUser({
          name,
          email,
          password: form.password,
          role: form.role,
          is_active: form.is_active,
        })
        showToast('User account created successfully.', 'success')
      }
      setModalOpen(false)
      await loadUsers()
    } catch (err) {
      setFormError(err?.message || 'Unable to save user account.')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleToggleStatus(target) {
    if (target.id === currentUser?.id && target.is_active) {
      showToast('You cannot deactivate your own account.', 'error')
      return
    }
    setTogglingId(target.id)
    try {
      await updateAdminUserStatus(target.id, !target.is_active)
      showToast(
        `${target.name} ${target.is_active ? 'deactivated' : 'activated'}.`,
        'success',
      )
      await loadUsers()
    } catch (err) {
      showToast(err?.message || 'Failed to update account status.', 'error')
    } finally {
      setTogglingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <section className="ps-card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold font-heading text-text-primary flex items-center gap-2">
            <Shield size={18} className="text-primary" />
            <span>Admin &amp; Supervisor Accounts</span>
          </h2>
          <p className="text-xs sm:text-sm text-text-secondary">
            Create and manage Supervisor and Admin accounts ({total} total).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadUsers()}
            disabled={loading}
            className="ps-btn ps-btn-secondary"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="ps-btn ps-btn-primary"
          >
            <Plus size={16} />
            <span>Add User</span>
          </button>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="ps-card border-danger/30 bg-danger-soft text-danger flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 text-sm">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => loadUsers()}
            className="ps-btn ps-btn-secondary h-8 px-3 text-xs"
          >
            Retry
          </button>
        </div>
      )}

      <div className="ps-table-wrap">
        <table className="ps-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-8 text-text-secondary">
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-8 text-text-secondary">
                  No user accounts found.
                </td>
              </tr>
            ) : (
              users.map((item) => {
                const isSelf = item.id === currentUser?.id
                return (
                  <tr key={item.id}>
                    <td className="font-medium">
                      {item.name}
                      {isSelf && (
                        <span className="ml-2 text-[11px] text-text-secondary">
                          (You)
                        </span>
                      )}
                    </td>
                    <td className="text-text-secondary">{item.email}</td>
                    <td>
                      <span
                        className={`ps-badge capitalize ${
                          item.role === 'admin'
                            ? 'bg-primary-soft text-primary'
                            : 'bg-surface-secondary text-text-primary border border-border'
                        }`}
                      >
                        {item.role}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`ps-badge ${
                          item.is_active
                            ? 'bg-success-soft text-success'
                            : 'bg-danger-soft text-danger'
                        }`}
                      >
                        {item.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="ps-btn ps-btn-secondary h-8 px-2.5 text-xs"
                          title="Edit user"
                        >
                          <Pencil size={13} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(item)}
                          disabled={togglingId === item.id || (isSelf && item.is_active)}
                          className="ps-btn ps-btn-secondary h-8 px-2.5 text-xs"
                          title={
                            isSelf && item.is_active
                              ? 'Cannot deactivate your own account'
                              : item.is_active
                                ? 'Deactivate account'
                                : 'Activate account'
                          }
                        >
                          {item.is_active ? (
                            <>
                              <UserX size={13} />
                              <span>Deactivate</span>
                            </>
                          ) : (
                            <>
                              <UserCheck size={13} />
                              <span>Activate</span>
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="ps-card w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-heading text-lg font-semibold flex items-center gap-2">
                <UserPlus size={18} className="text-primary" />
                <span>{editingUser ? 'Edit Account' : 'Create Account'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1 text-text-secondary hover:text-text-primary cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                className="p-3 rounded-sm bg-danger-soft border border-danger/30 text-danger text-xs flex items-start gap-2"
              >
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4" noValidate>
              <div>
                <label htmlFor="user-name" className="ps-label">
                  Full Name
                </label>
                <input
                  id="user-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="ps-input"
                  required
                />
              </div>

              <div>
                <label htmlFor="user-email" className="ps-label">
                  Email Address
                </label>
                <input
                  id="user-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  className="ps-input"
                  required
                />
              </div>

              <div>
                <label htmlFor="user-role" className="ps-label">
                  Role
                </label>
                <select
                  id="user-role"
                  value={form.role}
                  onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                  disabled={editingUser?.id === currentUser?.id}
                  className="ps-input"
                >
                  <option value="supervisor">Supervisor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div>
                <label htmlFor="user-password" className="ps-label">
                  {editingUser ? 'New Password (optional)' : 'Password'}
                </label>
                <div className="relative">
                  <input
                    id="user-password"
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, password: e.target.value }))
                    }
                    className="ps-input pr-10"
                    required={!editingUser}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-text-secondary hover:text-text-primary cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <p className="text-[11px] text-text-secondary mt-1">
                  Min 8 chars with uppercase, lowercase, number, and special character.
                </p>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-text-primary cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  disabled={editingUser?.id === currentUser?.id}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, is_active: e.target.checked }))
                  }
                />
                <span>Account Active</span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="ps-btn ps-btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="ps-btn ps-btn-primary"
                >
                  {isSaving ? 'Saving...' : editingUser ? 'Save Changes' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
