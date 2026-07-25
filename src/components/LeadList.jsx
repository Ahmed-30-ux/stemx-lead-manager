import { useState, useEffect } from 'react';
import { useLeadStore } from '../store/useLeadStore';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Trash2, Eye, Download, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { api } from '../services/api';

const classBadgeColors = {
  'High Paying': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  'Budget': 'bg-amber-100 text-amber-700 border-amber-200',
  'Online': 'bg-violet-100 text-violet-700 border-violet-200',
  'In House': 'bg-blue-100 text-blue-700 border-blue-200',
  'Partners': 'bg-pink-100 text-pink-700 border-pink-200',
};

const classDotColors = {
  'High Paying': 'bg-emerald-500',
  'Budget': 'bg-amber-500',
  'Online': 'bg-violet-500',
  'In House': 'bg-blue-500',
  'Partners': 'bg-pink-500',
};

const statusBadgeColors = {
  'New': 'bg-blue-100 text-blue-700',
  'Contacted': 'bg-indigo-100 text-indigo-700',
  'Interested': 'bg-green-100 text-green-700',
  'Follow-up': 'bg-amber-100 text-amber-700',
  'Converted': 'bg-emerald-100 text-emerald-700',
  'Lost': 'bg-red-100 text-red-700',
};

export default function LeadList() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { CLASSIFICATIONS, STATUSES } = useLeadStore();

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedClass, setSelectedClass] = useState(searchParams.get('class') || 'All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const loadLeads = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (search) params.q = search;
      if (selectedClass !== 'All') params.classification = selectedClass;
      if (selectedStatus !== 'All') params.status = selectedStatus;
      params.sort = sortBy;
      const data = await api.leads.list(params);
      setLeads(data);
    } catch (err) {
      console.error('Failed to fetch leads:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeads();
  }, [selectedClass, selectedStatus, sortBy]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadLeads();
  };

  const handleDelete = async (id) => {
    try {
      await api.leads.delete(id);
      setConfirmDelete(null);
      loadLeads();
    } catch (err) {
      alert('Delete failed: ' + err.message);
    }
  };

  const handleExport = async () => {
    await api.leads.export();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stemx-dark">All Leads</h1>
          <p className="text-stemx-gray text-sm mt-1">{leads.length} lead{leads.length !== 1 ? 's' : ''} found</p>
        </div>
        <button
          onClick={handleExport}
          className="bg-stemx-success hover:bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors"
        >
          <Download size={16} />
          Export CSV
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg flex items-center gap-2">
          <AlertCircle size={16} />
          Error: {error}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stemx-gray" />
            <input
              type="text"
              placeholder="Search by name, phone, email, or Lead #..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-stemx-secondary focus:border-transparent transition-all"
            />
          </div>
          <button type="submit" className="bg-stemx-secondary text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-stemx-primary transition-colors">
            Search
          </button>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-stemx-secondary bg-white"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="name">By Name</option>
          </select>
        </form>

        <div className="flex flex-wrap gap-2 mt-3">
          <span className="text-xs text-stemx-gray self-center mr-1">Class:</span>
          <button
            onClick={() => setSelectedClass('All')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
              selectedClass === 'All'
                ? 'bg-stemx-dark text-white border-stemx-dark'
                : 'bg-white text-stemx-gray border-gray-200 hover:border-stemx-gray'
            }`}
          >
            All
          </button>
          {CLASSIFICATIONS.map(c => (
            <button
              key={c}
              onClick={() => setSelectedClass(c)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                selectedClass === c
                  ? 'bg-stemx-secondary text-white border-transparent'
                  : 'bg-white text-stemx-gray border-gray-200 hover:border-stemx-gray'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 mt-2">
          <span className="text-xs text-stemx-gray self-center mr-1">Status:</span>
          <button
            onClick={() => setSelectedStatus('All')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
              selectedStatus === 'All'
                ? 'bg-stemx-dark text-white border-stemx-dark'
                : 'bg-white text-stemx-gray border-gray-200 hover:border-stemx-gray'
            }`}
          >
            All
          </button>
          {STATUSES.map(s => (
            <button
              key={s}
              onClick={() => setSelectedStatus(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                selectedStatus === s
                  ? 'bg-stemx-secondary text-white border-transparent'
                  : 'bg-white text-stemx-gray border-gray-200 hover:border-stemx-gray'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block w-6 h-6 border-2 border-stemx-secondary border-t-transparent rounded-full animate-spin" />
            <p className="text-stemx-gray text-sm mt-2">Loading leads...</p>
          </div>
        ) : leads.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-stemx-gray text-sm">No leads found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left text-xs font-semibold text-stemx-gray uppercase tracking-wider py-3 px-4">Lead</th>
                  <th className="text-left text-xs font-semibold text-stemx-gray uppercase tracking-wider py-3 px-4">Name</th>
                  <th className="text-left text-xs font-semibold text-stemx-gray uppercase tracking-wider py-3 px-4">Phone</th>
                  <th className="text-left text-xs font-semibold text-stemx-gray uppercase tracking-wider py-3 px-4">Class</th>
                  <th className="text-left text-xs font-semibold text-stemx-gray uppercase tracking-wider py-3 px-4">Status</th>
                  <th className="text-left text-xs font-semibold text-stemx-gray uppercase tracking-wider py-3 px-4">Source</th>
                  <th className="text-left text-xs font-semibold text-stemx-gray uppercase tracking-wider py-3 px-4">Notes</th>
                  <th className="text-left text-xs font-semibold text-stemx-gray uppercase tracking-wider py-3 px-4">Follow-ups</th>
                  <th className="text-left text-xs font-semibold text-stemx-gray uppercase tracking-wider py-3 px-4">Date</th>
                  <th className="text-right text-xs font-semibold text-stemx-gray uppercase tracking-wider py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {leads.map(l => (
                  <tr
                    key={l.id}
                    className="border-b border-gray-50 hover:bg-stemx-light/30 transition-colors cursor-pointer"
                    onClick={() => navigate(`/lead/${l.id}`)}
                  >
                    <td className="py-3 px-4">
                      <span className="text-sm font-bold text-stemx-secondary">#{l.id}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm font-medium text-stemx-dark">{l.name}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-stemx-gray">{l.phone || '—'}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${classBadgeColors[l.classification] || 'bg-gray-100 text-gray-700'}`}>
                        {l.classification}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusBadgeColors[l.status] || 'bg-gray-100 text-gray-700'}`}>
                        {l.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-xs text-stemx-gray">{l.source || '—'}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-stemx-gray">{l.notes_count}</span>
                    </td>
                    <td className="py-3 px-4">
                      {l.pending_followups > 0 ? (
                        <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full font-medium">
                          {l.pending_followups} pending
                        </span>
                      ) : (
                        <span className="text-xs text-stemx-gray">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-stemx-gray">
                        {format(new Date(l.created_at), 'MMM dd, yyyy')}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={(e) => { e.stopPropagation(); navigate(`/lead/${l.id}`); }}
                          className="p-2 rounded-lg hover:bg-stemx-light text-stemx-gray hover:text-stemx-secondary transition-colors"
                          title="View Lead"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); setConfirmDelete(l.id); }}
                          className="p-2 rounded-lg hover:bg-red-50 text-stemx-gray hover:text-red-600 transition-colors"
                          title="Delete Lead"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {confirmDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full mx-4 shadow-2xl">
            <h3 className="text-lg font-semibold text-stemx-dark mb-2">Delete Lead #{confirmDelete}?</h3>
            <p className="text-sm text-stemx-gray mb-6">
              This will permanently delete this lead and all its data. This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 text-sm font-medium text-stemx-gray hover:text-stemx-dark transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(confirmDelete)}
                className="px-4 py-2 bg-red-500 text-white text-sm font-medium rounded-lg hover:bg-red-600 transition-colors"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
