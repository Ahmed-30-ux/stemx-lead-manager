import { useState, useEffect } from 'react';
import { useLeadStore } from '../store/useLeadStore';
import { Users, TrendingUp, Calendar, BookOpen, Clock, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { api } from '../services/api';

const classColors = {
  'High Paying': 'bg-stemx-highpaying',
  'Budget': 'bg-stemx-budget',
  'Online': 'bg-stemx-online',
  'In House': 'bg-stemx-inhouse',
  'Partners': 'bg-stemx-partner',
};

export default function Dashboard() {
  const { CLASSIFICATIONS } = useLeadStore();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await api.leads.stats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="inline-block w-6 h-6 border-2 border-stemx-secondary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-20">
        <p className="text-stemx-gray">Failed to load dashboard</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stemx-dark">Dashboard</h1>
          <p className="text-stemx-gray text-sm mt-1">Welcome back to STEMX Lead Manager</p>
        </div>
        <button
          onClick={() => navigate('/add')}
          className="bg-stemx-secondary hover:bg-stemx-primary text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors shadow-md"
        >
          <UserPlus size={16} />
          New Lead
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Leads" value={stats.total} color="bg-stemx-secondary" />
        <StatCard icon={UserPlus} label="New Today" value={stats.newToday} color="bg-stemx-success" />
        <StatCard icon={Clock} label="Pending Follow-ups" value={stats.pendingFollowUps} color="bg-stemx-warning" />
        <StatCard icon={BookOpen} label="Courses Taken" value={stats.totalCourses} color="bg-stemx-accent" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-stemx-dark mb-4">Leads by Classification</h2>
          <div className="space-y-3">
            {CLASSIFICATIONS.map(c => {
              const count = stats.byClassification[c] || 0;
              const pct = stats.total > 0 ? (count / stats.total) * 100 : 0;
              return (
                <button
                  key={c}
                  onClick={() => navigate(`/leads?class=${encodeURIComponent(c)}`)}
                  className="w-full text-left flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className={`w-3 h-3 rounded-full ${classColors[c]}`} />
                  <span className="text-sm font-medium text-stemx-dark w-24">{c}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-2.5">
                    <div
                      className={`h-2.5 rounded-full ${classColors[c]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-sm text-stemx-gray font-mono w-8 text-right">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-stemx-dark mb-4">Upcoming Follow-ups</h2>
          {(!stats.upcomingFollowUps || stats.upcomingFollowUps.length === 0) ? (
            <p className="text-stemx-gray text-sm py-8 text-center">No pending follow-ups</p>
          ) : (
            <div className="space-y-3">
              {stats.upcomingFollowUps.map(f => (
                <div
                  key={f.id}
                  onClick={() => navigate(`/lead/${f.lead_id}`)}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-stemx-light transition-colors"
                >
                  <div className="w-10 h-10 bg-stemx-secondary/10 rounded-full flex items-center justify-center">
                    <Calendar size={16} className="text-stemx-secondary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-stemx-dark">{f.lead_name}</p>
                    <p className="text-xs text-stemx-gray">{f.note || 'Follow-up'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium text-stemx-secondary">
                      {format(new Date(f.date), 'MMM dd')}
                    </p>
                    {f.time && <p className="text-[11px] text-stemx-gray">{f.time}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-stemx-dark">Recent Leads</h2>
          <button
            onClick={() => navigate('/leads')}
            className="text-sm text-stemx-secondary hover:underline font-medium"
          >
            View All
          </button>
        </div>
        {(!stats.recentLeads || stats.recentLeads.length === 0) ? (
          <p className="text-stemx-gray text-sm py-8 text-center">No leads yet. Add your first lead!</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-semibold text-stemx-gray uppercase tracking-wider pb-3 px-2">Lead</th>
                  <th className="text-left text-xs font-semibold text-stemx-gray uppercase tracking-wider pb-3 px-2">Name</th>
                  <th className="text-left text-xs font-semibold text-stemx-gray uppercase tracking-wider pb-3 px-2">Phone</th>
                  <th className="text-left text-xs font-semibold text-stemx-gray uppercase tracking-wider pb-3 px-2">Class</th>
                  <th className="text-left text-xs font-semibold text-stemx-gray uppercase tracking-wider pb-3 px-2">Status</th>
                  <th className="text-left text-xs font-semibold text-stemx-gray uppercase tracking-wider pb-3 px-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentLeads.map(l => (
                  <tr
                    key={l.id}
                    onClick={() => navigate(`/lead/${l.id}`)}
                    className="border-b border-gray-50 hover:bg-stemx-light/50 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-2 text-sm font-bold text-stemx-secondary">#{l.id}</td>
                    <td className="py-3 px-2 text-sm font-medium text-stemx-dark">{l.name}</td>
                    <td className="py-3 px-2 text-sm text-stemx-gray">{l.phone}</td>
                    <td className="py-3 px-2">
                      <span className={`text-xs px-2 py-1 rounded-full text-white ${classColors[l.classification] || 'bg-gray-400'}`}>
                        {l.classification}
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-stemx-gray">
                        {l.status}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-sm text-stemx-gray">
                      {format(new Date(l.created_at), 'MMM dd, yyyy')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
      <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center shadow-md`}>
        <Icon size={20} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-stemx-dark">{value}</p>
        <p className="text-xs text-stemx-gray font-medium">{label}</p>
      </div>
    </div>
  );
}
