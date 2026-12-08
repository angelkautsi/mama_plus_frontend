import React, { useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { UserAvatar } from '../ui/UserAvatar';
import { UserAccount, UserRole } from '../../types';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Stethoscope,
  HeartHandshake,
  MoreVertical,
  Mail,
  Phone,
  Calendar,
  Key
} from 'lucide-react';
import {
  AccountReviewDetail,
  confirmAccountCreation,
} from '../../utils/accountConfirmation';

export const UserManagementModule: React.FC = () => {
  const {
    users,
    createUser,
    updateUser,
    toggleUserStatus,
    nursesList,
    facilities
  } = useMaternalCare();

  const [search, setSearch] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  // New user form state
  const [newName, setNewName] = useState<string>('');
  const [newEmail, setNewEmail] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [newRole, setNewRole] = useState<UserRole>('mother');
  const [newPhone, setNewPhone] = useState<string>('');
  const [newAssignedNurseId, setNewAssignedNurseId] = useState<string>('nurse-01');
  const [newGestationWeek, setNewGestationWeek] = useState<number>(20);
  const [newAge, setNewAge] = useState<string>('');
  const [newDueDate, setNewDueDate] = useState<string>('');
  const [newGravida, setNewGravida] = useState<string>('');
  const [newPara, setNewPara] = useState<string>('');
  const [newBloodType, setNewBloodType] = useState<string>('');
  const [newAllergies, setNewAllergies] = useState<string>('');
  const [newMedicalConditions, setNewMedicalConditions] = useState<string>('');
  const [newDepartment, setNewDepartment] = useState<string>('Antenatal Triage');

  const filteredUsers = users.filter((u) => {
    const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.phone.includes(search);
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    if (newPassword.length < 8) {
      window.alert('Set an initial password of at least 8 characters.');
      return;
    }

    const assignedNurse = nursesList.find(n => n.id === newAssignedNurseId);
    const accountDetails: AccountReviewDetail[] = [
      { label: 'Full name', value: newName.trim() },
      { label: 'Email', value: newEmail.trim() },
      { label: 'Role', value: newRole },
      { label: 'Phone number', value: newPhone.trim() || '+254 700 000 000' },
      { label: 'Facility', value: facilities[0]?.name },
    ];
    if (newRole === 'mother') {
      accountDetails.push(
        { label: 'Assigned nurse', value: assignedNurse?.name },
        { label: 'Gestation week', value: newGestationWeek },
        { label: 'Age', value: newAge },
        { label: 'Estimated due date', value: newDueDate },
        { label: 'Pregnancy number (gravida)', value: newGravida },
        { label: 'Previous births (para)', value: newPara },
        { label: 'Blood group', value: newBloodType },
        { label: 'Allergies', value: newAllergies },
        { label: 'Medical conditions', value: newMedicalConditions },
      );
    }
    if (newRole === 'nurse') {
      accountDetails.push({ label: 'Clinical department', value: newDepartment });
    }
    if (!confirmAccountCreation(newRole, accountDetails)) return;

    await createUser({
      name: newName.trim(),
      email: newEmail.trim(),
      password: newPassword,
      role: newRole,
      status: 'active',
      phone: newPhone.trim() || '+254 700 000 000',
      avatar: newRole === 'nurse'
        ? 'https://images.unsplash.com/photo-1594824813589-7080a2b84c8a?auto=format&fit=crop&q=80&w=256'
        : newRole === 'admin'
        ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256'
        : 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=256',
      assignedNurseId: newRole === 'mother' ? newAssignedNurseId : undefined,
      assignedNurseName: newRole === 'mother' ? assignedNurse?.name : undefined,
      assignedFacilityName: facilities[0].name,
      gestationWeek: newRole === 'mother' ? newGestationWeek : undefined,
      age: newRole === 'mother' && newAge ? Number(newAge) : undefined,
      dueDate: newRole === 'mother' ? newDueDate : undefined,
      gravida: newRole === 'mother' && newGravida ? Number(newGravida) : undefined,
      para: newRole === 'mother' && newPara ? Number(newPara) : undefined,
      bloodType: newRole === 'mother' ? newBloodType : undefined,
      allergies: newRole === 'mother'
        ? newAllergies.split(',').map(item => item.trim()).filter(Boolean)
        : undefined,
      medicalConditions: newRole === 'mother'
        ? newMedicalConditions.split(',').map(item => item.trim()).filter(Boolean)
        : undefined,
      department: newRole === 'nurse' ? newDepartment : undefined,
    });

    setShowAddModal(false);
    setNewName('');
    setNewEmail('');
    setNewPassword('');
    setNewPhone('');
    setNewAge('');
    setNewDueDate('');
    setNewGravida('');
    setNewPara('');
    setNewBloodType('');
    setNewAllergies('');
    setNewMedicalConditions('');
  };

  return (
    <div className="space-y-6">
      {/* Header and Quick Stats */}
      <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-ink-100 text-ink-700">
              <Users className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-extrabold text-ink-900">
              User Account Management
            </h2>
            <span className="text-[11px] font-bold bg-ink-100 text-ink-700 px-2 py-0.5 rounded-full border border-ink-200">
              Module 1
            </span>
          </div>
          <p className="text-xs text-ink-500 mt-1">
            Create, edit, activate/deactivate, and manage permissions across Administrators, Nurses, and Pregnant Mothers
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs sm:text-sm font-semibold shadow-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>Provision New Account</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-ink-200 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-ink-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
          />
        </div>

        <div className="flex items-center gap-1 w-full sm:w-auto overflow-x-auto">
          {(['all', 'admin', 'nurse', 'mother'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors whitespace-nowrap border ${
                roleFilter === r
                  ? 'bg-ink-800 text-white border-ink-800'
                  : 'bg-white text-ink-600 border-ink-200 hover:bg-ink-50'
              }`}
            >
              {r === 'mother' ? 'Pregnant Women' : r === 'all' ? 'All Roles' : `${r}s`}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table / Grid */}
      <div className="bg-white rounded-xl border border-ink-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-ink-700">
            <thead className="bg-ink-50 border-b border-ink-200 text-[11px] uppercase tracking-wider font-semibold text-ink-500">
              <tr>
                <th className="py-3.5 px-4">User Identity</th>
                <th className="py-3.5 px-4">Role & Department</th>
                <th className="py-3.5 px-4">Contact Info</th>
                <th className="py-3.5 px-4">Account Status</th>
                <th className="py-3.5 px-4">Assigned Nurse / Facility</th>
                <th className="py-3.5 px-4 text-right">Administrative Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-200/70">
              {filteredUsers.map((u) => {
                const isActive = u.status === 'active';
                return (
                  <tr key={u.id} className="hover:bg-ink-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          src={u.avatar}
                          name={u.name}
                          className="h-10 w-10 border border-ink-200 text-xs"
                        />
                        <div>
                          <div className="font-semibold text-ink-900 text-sm">{u.name}</div>
                          <span className="text-[11px] text-ink-400 font-mono">ID: {u.id}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-ink-100 text-ink-700">
                        {u.role === 'admin' && <ShieldCheck className="w-3 h-3" />}
                        {u.role === 'nurse' && <Stethoscope className="w-3 h-3" />}
                        {u.role === 'mother' && <HeartHandshake className="w-3 h-3" />}
                        {u.role === 'mother' ? 'Pregnant Mother' : u.role}
                      </span>
                      {u.department && (
                        <p className="text-[11px] text-ink-500 mt-0.5">{u.department}</p>
                      )}
                      {u.gestationWeek && (
                        <p className="text-[11px] text-ink-500 mt-0.5">Week {u.gestationWeek} Gestation</p>
                      )}
                    </td>

                    <td className="py-3.5 px-4 space-y-0.5">
                      <div className="flex items-center gap-1.5 text-ink-600">
                        <Mail className="w-3 h-3 text-ink-400" />
                        <span>{u.email}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-ink-500">
                        <Phone className="w-3 h-3 text-ink-400" />
                        <span>{u.phone}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        isActive
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-brand-50 text-brand-700 border border-brand-200'
                      }`}>
                        {isActive ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        <span className="capitalize">{u.status}</span>
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      {u.role === 'mother' ? (
                        <div>
                          <p className="font-semibold text-ink-800">{u.assignedNurseName || 'Nurse Grace Mwangi'}</p>
                          <p className="text-[11px] text-ink-400">{u.assignedFacilityName || 'St. Jude Maternal'}</p>
                        </div>
                      ) : u.role === 'nurse' ? (
                        <div>
                          <p className="font-semibold text-ink-800">{u.assignedFacilityName || 'St. Jude Maternal'}</p>
                          <p className="text-[11px] text-ink-400">Duty: {u.dutyHours || 'Day Shift'}</p>
                        </div>
                      ) : (
                        <span className="text-ink-400 text-[11px]">System-Wide Oversight</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => toggleUserStatus(u.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-brand-50 hover:bg-brand-100 text-brand-700 border border-brand-200'
                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {isActive ? 'Deactivate' : 'Activate Account'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Provision User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-ink-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-h-[90vh] overflow-y-auto bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-ink-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-ink-900">Provision New MAMA+ User</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-ink-400 hover:text-ink-600 text-xl font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-ink-700 mb-1">Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Mary Wanjiku"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Email Address</label>
                <input
                  type="email"
                  placeholder="e.g. mary.w@gmail.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  required
                  className="w-full px-3.5 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Initial Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength={8}
                  required
                  autoComplete="new-password"
                  className="w-full px-3.5 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  placeholder="+254 700 123 456"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-700 mb-1">Assigned Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as UserRole)}
                  className="w-full px-3.5 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                >
                  <option value="mother">Pregnant Woman / Mother</option>
                  <option value="nurse">Nurse / Healthcare Personnel</option>
                  <option value="admin">IT System Administrator</option>
                </select>
              </div>

              {newRole === 'mother' && (
                <>
                  <div>
                    <label className="block font-semibold text-ink-700 mb-1">Current Gestation (Weeks)</label>
                    <input
                      type="number"
                      min={4}
                      max={42}
                      value={newGestationWeek}
                      onChange={(e) => setNewGestationWeek(parseInt(e.target.value, 10))}
                      className="w-full px-3.5 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-ink-700 mb-1">Age</label>
                      <input
                        type="number"
                        min={10}
                        max={70}
                        value={newAge}
                        onChange={event => setNewAge(event.target.value)}
                        className="w-full px-3.5 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-ink-700 mb-1">Blood group</label>
                      <select
                        value={newBloodType}
                        onChange={event => setNewBloodType(event.target.value)}
                        className="w-full px-3.5 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                      >
                        <option value="">Not provided</option>
                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-ink-700 mb-1">Estimated due date</label>
                      <input
                        type="date"
                        value={newDueDate}
                        onChange={event => setNewDueDate(event.target.value)}
                        className="w-full px-3.5 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-ink-700 mb-1">Pregnancy number (gravida)</label>
                      <input
                        type="number"
                        min={1}
                        value={newGravida}
                        onChange={event => setNewGravida(event.target.value)}
                        className="w-full px-3.5 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-ink-700 mb-1">Previous births (para)</label>
                      <input
                        type="number"
                        min={0}
                        value={newPara}
                        onChange={event => setNewPara(event.target.value)}
                        className="w-full px-3.5 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-ink-700 mb-1">Allergies</label>
                    <input
                      type="text"
                      value={newAllergies}
                      onChange={event => setNewAllergies(event.target.value)}
                      placeholder="Separate multiple allergies with commas"
                      className="w-full px-3.5 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-ink-700 mb-1">Medical conditions</label>
                    <input
                      type="text"
                      value={newMedicalConditions}
                      onChange={event => setNewMedicalConditions(event.target.value)}
                      placeholder="Separate multiple conditions with commas"
                      className="w-full px-3.5 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-ink-700 mb-1">Assign Primary Midwife</label>
                    <select
                      value={newAssignedNurseId}
                      onChange={(e) => setNewAssignedNurseId(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                    >
                      {nursesList.map((n) => (
                        <option key={n.id} value={n.id}>{n.name} ({n.facility})</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {newRole === 'nurse' && (
                <div>
                  <label className="block font-semibold text-ink-700 mb-1">Clinical Department</label>
                  <input
                    type="text"
                    value={newDepartment}
                    onChange={(e) => setNewDepartment(e.target.value)}
                    placeholder="e.g. Antenatal Triage & Tele-Care"
                    className="w-full px-3.5 py-2 rounded-lg border border-ink-300 text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                  />
                </div>
              )}

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-white hover:bg-ink-50 text-ink-700 border border-ink-200 rounded-lg font-semibold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-semibold text-xs shadow-sm cursor-pointer"
                >
                  Save & Provision Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
