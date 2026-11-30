import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  CheckCircle2,
  Circle,
  Eye,
  ImagePlus,
  Mail,
  MapPin,
  Plus,
  ShieldCheck,
  Star,
  Store,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import SortableTable from '../components/SortableTable';
import Modal from '../components/Modal';
import FormField from '../components/FormField';
import { adminApi } from '../api/endpoints';
import { extractErrorMessage } from '../api/client';
import {
  formatRoleLabel,
  getPasswordChecks,
  validateAddress,
  validateEmail,
  validateName,
  validatePassword,
} from '../utils/validation';

const INITIAL_USER_FORM = {
  name: '',
  email: '',
  address: '',
  password: '',
  role: 'USER',
};

const INITIAL_STORE_FORM = {
  name: '',
  email: '',
  address: '',
  bannerImage: '',
  ownerMode: 'inline',
  ownerId: '',
  ownerName: '',
  ownerEmail: '',
  ownerAddress: '',
  ownerPassword: '',
};

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxWidth = 1200;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [activeTab, setActiveTab] = useState('stores');

  const [stores, setStores] = useState([]);
  const [storesLoading, setStoresLoading] = useState(true);
  const [storeFilters, setStoreFilters] = useState({ name: '', email: '', address: '' });
  const [storeSort, setStoreSort] = useState({ sortBy: 'name', sortOrder: 'asc' });

  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [userFilters, setUserFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [userSort, setUserSort] = useState({ sortBy: 'name', sortOrder: 'asc' });

  const [storeOwners, setStoreOwners] = useState([]);

  const [addUserOpen, setAddUserOpen] = useState(false);
  const [userForm, setUserForm] = useState(INITIAL_USER_FORM);
  const [userFormErrors, setUserFormErrors] = useState({});
  const [creatingUser, setCreatingUser] = useState(false);

  const [addStoreOpen, setAddStoreOpen] = useState(false);
  const [storeForm, setStoreForm] = useState(INITIAL_STORE_FORM);
  const [storeFormErrors, setStoreFormErrors] = useState({});
  const [creatingStore, setCreatingStore] = useState(false);

  const [selectedUser, setSelectedUser] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const data = await adminApi.getDashboard();
      if (data?.stats) setStats(data.stats);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load dashboard stats'));
    }
  }, []);

  const fetchStores = useCallback(async () => {
    setStoresLoading(true);
    try {
      const params = {
        sortBy: storeSort.sortBy,
        sortOrder: storeSort.sortOrder,
      };
      if (storeFilters.name.trim()) params.name = storeFilters.name.trim();
      if (storeFilters.email.trim()) params.email = storeFilters.email.trim();
      if (storeFilters.address.trim()) params.address = storeFilters.address.trim();

      const data = await adminApi.getStores(params);
      setStores(data.stores || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load stores'));
    } finally {
      setStoresLoading(false);
    }
  }, [storeFilters, storeSort]);

  const fetchUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const params = {
        sortBy: userSort.sortBy,
        sortOrder: userSort.sortOrder,
      };
      if (userFilters.name.trim()) params.name = userFilters.name.trim();
      if (userFilters.email.trim()) params.email = userFilters.email.trim();
      if (userFilters.address.trim()) params.address = userFilters.address.trim();
      if (userFilters.role) params.role = userFilters.role;

      const data = await adminApi.getUsers(params);
      setUsers(data.users || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load users'));
    } finally {
      setUsersLoading(false);
    }
  }, [userFilters, userSort]);

  const fetchStoreOwners = useCallback(async () => {
    try {
      const data = await adminApi.getUsers({ role: 'STORE_OWNER', sortBy: 'name', sortOrder: 'asc' });
      setStoreOwners(data.users || []);
    } catch {
      // Non-fatal for modal dropdown
    }
  }, []);

  useEffect(() => {
    let active = true;
    adminApi
      .getDashboard()
      .then((data) => {
        if (active && data?.stats) setStats(data.stats);
      })
      .catch((err) => {
        if (active) toast.error(extractErrorMessage(err, 'Failed to load dashboard stats'));
      });

    adminApi
      .getUsers({ role: 'STORE_OWNER', sortBy: 'name', sortOrder: 'asc' })
      .then((data) => {
        if (active) setStoreOwners(data.users || []);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchStores, 200);
    return () => clearTimeout(t);
  }, [fetchStores]);

  useEffect(() => {
    const t = setTimeout(fetchUsers, 200);
    return () => clearTimeout(t);
  }, [fetchUsers]);

  const openUserDetails = async (userRow) => {
    setDetailsLoading(true);
    setSelectedUser(userRow);
    try {
      const data = await adminApi.getUserDetails(userRow.id);
      setSelectedUser(data.user);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load user details'));
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    const errs = {
      name: validateName(userForm.name, 'Name'),
      email: validateEmail(userForm.email),
      address: validateAddress(userForm.address),
      password: validatePassword(userForm.password),
    };
    const active = Object.fromEntries(Object.entries(errs).filter(([, v]) => Boolean(v)));
    if (Object.keys(active).length > 0) {
      setUserFormErrors(active);
      return;
    }

    setCreatingUser(true);
    try {
      await adminApi.createUser({
        name: userForm.name.trim(),
        email: userForm.email.trim(),
        address: userForm.address.trim(),
        password: userForm.password,
        role: userForm.role,
      });
      toast.success('User added successfully');
      setAddUserOpen(false);
      setUserForm(INITIAL_USER_FORM);
      setUserFormErrors({});
      fetchStats();
      fetchUsers();
      if (userForm.role === 'STORE_OWNER') fetchStoreOwners();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not create user'));
    } finally {
      setCreatingUser(false);
    }
  };

  const handleBannerFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setStoreFormErrors((p) => ({ ...p, bannerImage: 'Please select an image file (PNG, JPG, WebP)' }));
      return;
    }
    try {
      const compressed = await compressImageFile(file);
      setStoreForm((p) => ({ ...p, bannerImage: compressed }));
      setStoreFormErrors((p) => ({ ...p, bannerImage: '' }));
    } catch (err) {
      toast.error(err.message || 'Could not process image');
    }
  };

  const handleCreateStore = async (e) => {
    e.preventDefault();
    const errs = {
      name: validateName(storeForm.name, 'Store Name'),
      email: validateEmail(storeForm.email),
      address: validateAddress(storeForm.address),
    };

    const trimmedBanner = storeForm.bannerImage.trim();
    if (
      trimmedBanner &&
      !/^https?:\/\/.+/i.test(trimmedBanner) &&
      !trimmedBanner.startsWith('/images/') &&
      !trimmedBanner.startsWith('data:image/')
    ) {
      errs.bannerImage = 'Enter a valid http(s) image URL or upload an image file';
    }

    if (storeForm.ownerMode === 'existing') {
      if (!storeForm.ownerId) errs.ownerId = 'Please select an existing Store Owner';
    } else {
      errs.ownerName = validateName(storeForm.ownerName, 'Owner Name');
      errs.ownerEmail = validateEmail(storeForm.ownerEmail);
      errs.ownerAddress = validateAddress(storeForm.ownerAddress);
      errs.ownerPassword = validatePassword(storeForm.ownerPassword);
    }

    const active = Object.fromEntries(Object.entries(errs).filter(([, v]) => Boolean(v)));
    if (Object.keys(active).length > 0) {
      setStoreFormErrors(active);
      return;
    }

    const payload = {
      name: storeForm.name.trim(),
      email: storeForm.email.trim(),
      address: storeForm.address.trim(),
      ...(trimmedBanner ? { bannerImage: trimmedBanner } : {}),
      ...(storeForm.ownerMode === 'existing'
        ? { ownerId: Number(storeForm.ownerId) }
        : {
            owner: {
              name: storeForm.ownerName.trim(),
              email: storeForm.ownerEmail.trim(),
              address: storeForm.ownerAddress.trim(),
              password: storeForm.ownerPassword,
            },
          }),
    };

    setCreatingStore(true);
    try {
      await adminApi.createStore(payload);
      toast.success('Store created successfully');
      setAddStoreOpen(false);
      setStoreForm(INITIAL_STORE_FORM);
      setStoreFormErrors({});
      fetchStats();
      fetchStores();
      fetchUsers();
      fetchStoreOwners();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not create store'));
    } finally {
      setCreatingStore(false);
    }
  };

  const userPasswordChecks = getPasswordChecks(userForm.password);

  const storeColumns = [
    {
      key: 'name',
      label: 'Store Name',
      render: (row) => <span className="font-semibold text-slate-900">{row.name}</span>,
    },
    { key: 'email', label: 'Email' },
    {
      key: 'address',
      label: 'Address',
      render: (row) => <span className="line-clamp-2 max-w-xs text-slate-600">{row.address}</span>,
    },
    {
      key: 'rating',
      label: 'Rating',
      render: (row) => (
        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span>{row.rating ? Number(row.rating).toFixed(1) : '0.0'}</span>
          <span className="font-normal text-amber-600/80">({row.totalRatings})</span>
        </div>
      ),
    },
  ];

  const userColumns = [
    {
      key: 'name',
      label: 'Name',
      render: (row) => <span className="font-semibold text-slate-900">{row.name}</span>,
    },
    { key: 'email', label: 'Email' },
    {
      key: 'address',
      label: 'Address',
      render: (row) => <span className="line-clamp-2 max-w-xs text-slate-600">{row.address}</span>,
    },
    {
      key: 'role',
      label: 'Role',
      render: (row) => {
        const badgeStyle =
          row.role === 'ADMIN'
            ? 'bg-indigo-50 text-indigo-700'
            : row.role === 'STORE_OWNER'
            ? 'bg-amber-50 text-amber-700'
            : 'bg-emerald-50 text-emerald-700';
        return (
          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${badgeStyle}`}>
            {formatRoleLabel(row.role)}
          </span>
        );
      },
    },
    {
      key: 'details',
      label: 'Details',
      sortable: false,
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openUserDetails(row);
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-600"
        >
          <Eye className="h-3.5 w-3.5" /> View
        </button>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFB]">
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-7 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <ShieldCheck className="h-3.5 w-3.5" /> System Administrator Console
            </span>
            <h1 className="font-display mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Platform Overview &amp; Management
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setAddUserOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-xs transition hover:border-indigo-200 hover:bg-indigo-50/50"
            >
              <Plus className="h-4 w-4 text-indigo-600" /> Add User
            </button>
            <button
              type="button"
              onClick={() => setAddStoreOpen(true)}
              className="brand-gradient inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:opacity-95"
            >
              <Plus className="h-4 w-4" /> Add Store
            </button>
          </div>
        </div>

        <section className="grid gap-5 sm:grid-cols-3">
          {[
            {
              label: 'Total Users',
              value: stats.totalUsers,
              icon: Users,
              accent: 'bg-indigo-50 text-indigo-600',
            },
            {
              label: 'Total Stores',
              value: stats.totalStores,
              icon: Store,
              accent: 'bg-violet-50 text-violet-600',
            },
            {
              label: 'Total Submitted Ratings',
              value: stats.totalRatings,
              icon: Star,
              accent: 'bg-amber-50 text-amber-500',
            },
          ].map((card) => (
            <div
              key={card.label}
              className="flex items-center justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {card.label}
                </p>
                <p className="font-display mt-2 text-3xl font-extrabold text-slate-900">
                  {card.value}
                </p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.accent}`}>
                <card.icon className="h-6 w-6" />
              </div>
            </div>
          ))}
        </section>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex rounded-2xl border border-slate-200/80 bg-white p-1 shadow-xs">
              <button
                type="button"
                onClick={() => setActiveTab('stores')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  activeTab === 'stores'
                    ? 'brand-gradient text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Store className="h-4 w-4" /> Stores ({stores.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('users')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  activeTab === 'users'
                    ? 'brand-gradient text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Users className="h-4 w-4" /> Users ({users.length})
              </button>
            </div>
          </div>

          {activeTab === 'stores' ? (
            <>
              <div className="grid gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:grid-cols-4">
                <input
                  type="text"
                  value={storeFilters.name}
                  onChange={(e) => setStoreFilters((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Filter by Name..."
                  className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
                <input
                  type="text"
                  value={storeFilters.email}
                  onChange={(e) => setStoreFilters((p) => ({ ...p, email: e.target.value }))}
                  placeholder="Filter by Email..."
                  className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
                <input
                  type="text"
                  value={storeFilters.address}
                  onChange={(e) => setStoreFilters((p) => ({ ...p, address: e.target.value }))}
                  placeholder="Filter by Address..."
                  className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setStoreFilters({ name: '', email: '', address: '' })}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <X className="h-3.5 w-3.5" /> Reset Filters
                </button>
              </div>

              <SortableTable
                columns={storeColumns}
                data={stores}
                sortBy={storeSort.sortBy}
                sortOrder={storeSort.sortOrder}
                onSort={(sortBy, sortOrder) => setStoreSort({ sortBy, sortOrder })}
                loading={storesLoading}
              />
            </>
          ) : (
            <>
              <div className="grid gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:grid-cols-5">
                <input
                  type="text"
                  value={userFilters.name}
                  onChange={(e) => setUserFilters((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Filter by Name..."
                  className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
                <input
                  type="text"
                  value={userFilters.email}
                  onChange={(e) => setUserFilters((p) => ({ ...p, email: e.target.value }))}
                  placeholder="Filter by Email..."
                  className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
                <input
                  type="text"
                  value={userFilters.address}
                  onChange={(e) => setUserFilters((p) => ({ ...p, address: e.target.value }))}
                  placeholder="Filter by Address..."
                  className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
                <select
                  value={userFilters.role}
                  onChange={(e) => setUserFilters((p) => ({ ...p, role: e.target.value }))}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm font-medium text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none"
                >
                  <option value="">All Roles</option>
                  <option value="USER">Normal User</option>
                  <option value="ADMIN">System Admin</option>
                  <option value="STORE_OWNER">Store Owner</option>
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setUserFilters({ name: '', email: '', address: '', role: '' })
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <X className="h-3.5 w-3.5" /> Reset Filters
                </button>
              </div>

              <SortableTable
                columns={userColumns}
                data={users}
                sortBy={userSort.sortBy}
                sortOrder={userSort.sortOrder}
                onSort={(sortBy, sortOrder) => setUserSort({ sortBy, sortOrder })}
                onRowClick={openUserDetails}
                loading={usersLoading}
              />
            </>
          )}
        </section>
      </main>

      {/* Add User Modal */}
      <Modal
        open={addUserOpen}
        onClose={() => setAddUserOpen(false)}
        title="Add New User"
        subtitle="Create a Normal User, System Administrator, or Store Owner account."
      >
        <form onSubmit={handleCreateUser} className="space-y-4">
          <FormField
            label="Full Name"
            name="addUserName"
            required
            maxLength={60}
            showCount
            value={userForm.name}
            onChange={(e) => {
              setUserForm((p) => ({ ...p, name: e.target.value }));
              setUserFormErrors((p) => ({ ...p, name: '' }));
            }}
            error={userFormErrors.name}
            helperText="20 to 60 characters"
            placeholder="e.g. Jordan Alexander Williams"
          />

          <FormField
            label="Email Address"
            name="addUserEmail"
            type="email"
            required
            value={userForm.email}
            onChange={(e) => {
              setUserForm((p) => ({ ...p, email: e.target.value }));
              setUserFormErrors((p) => ({ ...p, email: '' }));
            }}
            error={userFormErrors.email}
            placeholder="user@storeplus.app"
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Role <span className="text-rose-500">*</span>
            </label>
            <select
              value={userForm.role}
              onChange={(e) => setUserForm((p) => ({ ...p, role: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              <option value="USER">Normal User</option>
              <option value="ADMIN">System Administrator</option>
              <option value="STORE_OWNER">Store Owner</option>
            </select>
          </div>

          <FormField
            label="Address"
            name="addUserAddress"
            required
            multiline
            rows={2}
            maxLength={400}
            showCount
            value={userForm.address}
            onChange={(e) => {
              setUserForm((p) => ({ ...p, address: e.target.value }));
              setUserFormErrors((p) => ({ ...p, address: '' }));
            }}
            error={userFormErrors.address}
            placeholder="Full street address (max 400 characters)"
          />

          <FormField
            label="Password"
            name="addUserPassword"
            type="password"
            required
            value={userForm.password}
            onChange={(e) => {
              setUserForm((p) => ({ ...p, password: e.target.value }));
              setUserFormErrors((p) => ({ ...p, password: '' }));
            }}
            error={userFormErrors.password}
            placeholder="8-16 characters"
          />

          <div className="rounded-xl bg-slate-50 p-3 text-xs space-y-1">
            {[
              { ok: userPasswordChecks.length, label: '8 to 16 characters' },
              { ok: userPasswordChecks.uppercase, label: 'At least 1 uppercase letter' },
              { ok: userPasswordChecks.special, label: 'At least 1 special character' },
            ].map((item) => (
              <div
                key={item.label}
                className={`flex items-center gap-2 ${
                  item.ok ? 'font-medium text-emerald-600' : 'text-slate-500'
                }`}
              >
                {item.ok ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
                <span>{item.label}</span>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setAddUserOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creatingUser}
              className="brand-gradient rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 hover:opacity-95 disabled:opacity-60"
            >
              {creatingUser ? 'Creating...' : 'Create User'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Store Modal */}
      <Modal
        open={addStoreOpen}
        onClose={() => setAddStoreOpen(false)}
        title="Add New Store"
        subtitle="Register a storefront and link an existing or brand-new Store Owner."
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleCreateStore} className="space-y-4">
          <FormField
            label="Store Name"
            name="storeName"
            required
            maxLength={60}
            showCount
            value={storeForm.name}
            onChange={(e) => {
              setStoreForm((p) => ({ ...p, name: e.target.value }));
              setStoreFormErrors((p) => ({ ...p, name: '' }));
            }}
            error={storeFormErrors.name}
            helperText="20 to 60 characters"
            placeholder="e.g. Prism Modern Lifestyle Flagship"
          />

          <FormField
            label="Store Email"
            name="storeEmail"
            type="email"
            required
            value={storeForm.email}
            onChange={(e) => {
              setStoreForm((p) => ({ ...p, email: e.target.value }));
              setStoreFormErrors((p) => ({ ...p, email: '' }));
            }}
            error={storeFormErrors.email}
            placeholder="contact@prismstore.app"
          />

          <FormField
            label="Store Address"
            name="storeAddress"
            required
            multiline
            rows={2}
            maxLength={400}
            showCount
            value={storeForm.address}
            onChange={(e) => {
              setStoreForm((p) => ({ ...p, address: e.target.value }));
              setStoreFormErrors((p) => ({ ...p, address: '' }));
            }}
            error={storeFormErrors.address}
            placeholder="Store physical address (max 400 characters)"
          />

          <div className="space-y-2 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Store Banner Image (Optional)
              </label>
              {storeForm.bannerImage && (
                <button
                  type="button"
                  onClick={() => {
                    setStoreForm((p) => ({ ...p, bannerImage: '' }));
                    setStoreFormErrors((p) => ({ ...p, bannerImage: '' }));
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-500"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              )}
            </div>

            {storeForm.bannerImage && (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <img
                  src={storeForm.bannerImage}
                  alt="Store banner preview"
                  className="h-28 w-full object-cover"
                />
              </div>
            )}

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700 shrink-0">
                <ImagePlus className="h-4 w-4 text-indigo-600" />
                <span>Upload Image</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleBannerFileChange}
                  className="hidden"
                />
              </label>

              <input
                type="text"
                value={
                  storeForm.bannerImage.startsWith('data:image/') ? '' : storeForm.bannerImage
                }
                onChange={(e) => {
                  setStoreForm((p) => ({ ...p, bannerImage: e.target.value }));
                  setStoreFormErrors((p) => ({ ...p, bannerImage: '' }));
                }}
                placeholder={
                  storeForm.bannerImage.startsWith('data:image/')
                    ? 'Uploaded image attached (click Remove to switch)'
                    : 'Or paste image URL (https://...)'
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {storeFormErrors.bannerImage && (
              <p className="text-xs font-medium text-rose-600">{storeFormErrors.bannerImage}</p>
            )}
          </div>

          <div className="space-y-2 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Store Owner Assignment
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setStoreForm((p) => ({ ...p, ownerMode: 'inline' }))}
                className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                  storeForm.ownerMode === 'inline'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200'
                }`}
              >
                Create New Owner
              </button>
              <button
                type="button"
                onClick={() => setStoreForm((p) => ({ ...p, ownerMode: 'existing' }))}
                className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                  storeForm.ownerMode === 'existing'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200'
                }`}
              >
                Existing Store Owner
              </button>
            </div>

            {storeForm.ownerMode === 'existing' ? (
              <div className="pt-2">
                <select
                  value={storeForm.ownerId}
                  onChange={(e) => {
                    setStoreForm((p) => ({ ...p, ownerId: e.target.value }));
                    setStoreFormErrors((p) => ({ ...p, ownerId: '' }));
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="">Select a Store Owner...</option>
                  {storeOwners.map((owner) => (
                    <option key={owner.id} value={owner.id}>
                      {owner.name} ({owner.email})
                    </option>
                  ))}
                </select>
                {storeFormErrors.ownerId && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {storeFormErrors.ownerId}
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-3 pt-2">
                <FormField
                  label="Owner Full Name"
                  name="ownerName"
                  required
                  maxLength={60}
                  showCount
                  value={storeForm.ownerName}
                  onChange={(e) => {
                    setStoreForm((p) => ({ ...p, ownerName: e.target.value }));
                    setStoreFormErrors((p) => ({ ...p, ownerName: '' }));
                  }}
                  error={storeFormErrors.ownerName}
                  placeholder="20-60 characters"
                />
                <FormField
                  label="Owner Login Email"
                  name="ownerEmail"
                  type="email"
                  required
                  value={storeForm.ownerEmail}
                  onChange={(e) => {
                    setStoreForm((p) => ({ ...p, ownerEmail: e.target.value }));
                    setStoreFormErrors((p) => ({ ...p, ownerEmail: '' }));
                  }}
                  error={storeFormErrors.ownerEmail}
                  placeholder="owner@prismstore.app"
                />
                <FormField
                  label="Owner Address"
                  name="ownerAddress"
                  required
                  maxLength={400}
                  value={storeForm.ownerAddress}
                  onChange={(e) => {
                    setStoreForm((p) => ({ ...p, ownerAddress: e.target.value }));
                    setStoreFormErrors((p) => ({ ...p, ownerAddress: '' }));
                  }}
                  error={storeFormErrors.ownerAddress}
                  placeholder="Owner address"
                />
                <FormField
                  label="Owner Password"
                  name="ownerPassword"
                  type="password"
                  required
                  value={storeForm.ownerPassword}
                  onChange={(e) => {
                    setStoreForm((p) => ({ ...p, ownerPassword: e.target.value }));
                    setStoreFormErrors((p) => ({ ...p, ownerPassword: '' }));
                  }}
                  error={storeFormErrors.ownerPassword}
                  helperText="8-16 chars, 1 uppercase, 1 special char"
                  placeholder="Owner@1234"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setAddStoreOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creatingStore}
              className="brand-gradient rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 hover:opacity-95 disabled:opacity-60"
            >
              {creatingStore ? 'Creating...' : 'Create Store'}
            </button>
          </div>
        </form>
      </Modal>

      {/* User Details Modal */}
      <Modal
        open={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        title="User Details"
        subtitle="Account profile and role information"
      >
        {selectedUser && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-bold text-slate-900">
                    {selectedUser.name}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                    <Mail className="h-3.5 w-3.5" /> {selectedUser.email}
                  </p>
                </div>
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  {formatRoleLabel(selectedUser.role)}
                </span>
              </div>

              <div className="border-t border-slate-200/70 pt-3 text-xs text-slate-600">
                <p className="font-semibold uppercase tracking-wide text-slate-400">Address</p>
                <p className="mt-1 flex items-start gap-1.5 text-sm text-slate-700">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <span>{selectedUser.address}</span>
                </p>
              </div>
            </div>

            {selectedUser.role === 'STORE_OWNER' && (
              <div className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                    Store Owner Rating
                  </span>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm font-bold text-amber-700 shadow-xs">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span>
                      {detailsLoading
                        ? '...'
                        : selectedUser.rating != null
                        ? Number(selectedUser.rating).toFixed(2)
                        : '0.00'}
                    </span>
                  </div>
                </div>

                {selectedUser.storeSummary?.stores?.length > 0 && (
                  <div className="space-y-2 border-t border-amber-200/60 pt-2">
                    {selectedUser.storeSummary.stores.map((st) => (
                      <div
                        key={st.id}
                        className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-xs"
                      >
                        <span className="font-semibold text-slate-800">{st.name}</span>
                        <span className="font-bold text-amber-700">
                          {Number(st.averageRating).toFixed(1)} ★ ({st.totalRatings})
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
