import React, { useState, useEffect } from 'react';
import { Users, Shield, Zap, DollarSign, BookOpen, Search, CheckCircle2, TrendingUp, BarChart, Settings, UserCheck } from 'lucide-react';
import { User, Language, PlanType } from '../types';
import { getUsers, updateUserPlan } from '../utils/auth';

interface AdminDashboardProps {
  currentLang: Language;
  currentUser: User | null;
  storiesCount: number;
  showToast: (msg: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentLang,
  currentUser,
  storiesCount,
  showToast,
}) => {
  const isAr = currentLang === 'ar';
  const [users, setUsers] = useState<User[]>([]);
  const [userSearch, setUserSearch] = useState('');

  useEffect(() => {
    const loaded = getUsers().map(({ passwordHash, ...u }) => u);
    setUsers(loaded);
  }, []);

  const handlePlanChange = (userId: string, newPlan: PlanType) => {
    const updated = updateUserPlan(userId, newPlan);
    if (updated) {
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, plan: newPlan } : u)));
      showToast(isAr ? 'تم تحديث خطة المستخدم بنجاح' : 'User plan updated successfully');
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  const proCount = users.filter((u) => u.plan === 'pro').length;
  const premiumCount = users.filter((u) => u.plan === 'premium').length;
  const estimatedMRR = proCount * 19 + premiumCount * 49;

  return (
    <div className="space-y-8 py-4 animate-fade-in text-slate-100 max-w-6xl mx-auto">
      {/* Admin Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 border border-purple-500/30 p-6 rounded-3xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-purple-400">
            <Shield className="w-5 h-5 text-emerald-400" />
            <span className="text-xs font-bold uppercase tracking-wider">{isAr ? 'لوحة الإدارة التنفيذية' : 'SaaS Executive Admin'}</span>
          </div>
          <h1 className="text-2xl font-black text-white">{isAr ? 'إحصائيات المنصة والمستخدمين' : 'Platform System & User Analytics'}</h1>
        </div>
        <div className="px-3 py-1.5 rounded-xl bg-purple-950/80 border border-purple-500/30 text-purple-300 text-xs font-bold flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-emerald-400" />
          <span>{currentUser?.email} (Admin)</span>
        </div>
      </div>

      {/* STATS OVERVIEW CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold">{isAr ? 'المستخدمين المسجلين' : 'Total Users'}</span>
            <Users className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-2xl font-black text-white">{users.length}</p>
          <p className="text-[10px] text-emerald-400 font-medium">100% Verified Accounts</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold">{isAr ? 'الاشتراكات المدفوعة' : 'Paid Subscribers'}</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-amber-400">{proCount + premiumCount}</p>
          <p className="text-[10px] text-slate-400">{proCount} Pro • {premiumCount} Premium</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold">{isAr ? 'إجمالي القصص' : 'Stories Created'}</span>
            <BookOpen className="w-4 h-4 text-pink-400" />
          </div>
          <p className="text-2xl font-black text-white">{storiesCount}</p>
          <p className="text-[10px] text-purple-400 font-medium">Multi-Scene Batches</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold">{isAr ? 'الإيرادات الشهرية المقدرة' : 'Estimated MRR'}</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-emerald-400">${estimatedMRR}</p>
          <p className="text-[10px] text-slate-400">Stripe Monthly Recurring</p>
        </div>
      </div>

      {/* USER MANAGEMENT TABLE */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <h2 className="text-lg font-extrabold text-white">{isAr ? 'إدارة حسابات المشتركين' : 'Registered Users Directory'}</h2>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder={isAr ? 'بحث عن مستخدم...' : 'Search user by email or name...'}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider font-bold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">{isAr ? 'المستخدم' : 'User'}</th>
                <th className="py-3 px-4">{isAr ? 'الخطة الحالية' : 'Current Plan'}</th>
                <th className="py-3 px-4">{isAr ? 'تاريخ التسجيل' : 'Joined Date'}</th>
                <th className="py-3 px-4">{isAr ? 'تعديل الخطة' : 'Modify Plan'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="py-3 px-4 flex items-center gap-2">
                    <img
                      src={u.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${u.email}`}
                      alt={u.name}
                      className="w-7 h-7 rounded-lg bg-slate-800"
                    />
                    <div>
                      <p className="font-bold text-white">{u.name} {u.isAdmin && <span className="text-[10px] text-amber-400 font-mono">(Admin)</span>}</p>
                      <p className="text-[11px] text-slate-400">{u.email}</p>
                    </div>
                  </td>

                  <td className="py-3 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        u.plan === 'premium'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : u.plan === 'pro'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {u.plan}
                    </span>
                  </td>

                  <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>

                  <td className="py-3 px-4">
                    <select
                      value={u.plan}
                      onChange={(e) => handlePlanChange(u.id, e.target.value as PlanType)}
                      className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white focus:outline-none focus:border-purple-400"
                    >
                      <option value="free">FREE</option>
                      <option value="pro">PRO</option>
                      <option value="premium">PREMIUM</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
