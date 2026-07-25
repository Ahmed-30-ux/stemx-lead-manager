import { useState, useEffect } from 'react';
import { useLeadStore } from '../store/useLeadStore';
import { useNavigate } from 'react-router-dom';
import { Search, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { api } from '../services/api';

const classBadgeColors = {
  'High Paying': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  'Budget': 'bg-amber-100 text-amber-700 border-amber-200',
  'Online': 'bg-violet-100 text-violet-700 border-violet-200',
  'In House': 'bg-blue-100 text-blue-700 border-blue-200',
  'Partners': 'bg-pink-100 text-pink-700 border-pink-200',
};

export default function SearchPage() {
  const navigate = useNavigate();
  const { CLASSIFICATIONS } = useLeadStore();
  const [query, setQuery] = useState('');
  const [classification, setClassification] = useState('All');
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);

  const doSearch = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (query) params.q = query;
      if (classification !== 'All') params.classification = classification;
      const data = await api.leads.list(params);
      setLeads(data);
      setSearched(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    doSearch();
  };

  const handleClassChange = async (c) => {
    setClassification(c);
    setLoading(true);
    try {
      const params = {};
      if (query) params.q = query;
      if (c !== 'All') params.classification = c;
      const data = await api.leads.list(params);
      setLeads(data);
      setSearched(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stemx-dark">Search Leads</h1>
        <p className="text-stemx-gray text-sm mt-1">Search by lead number, name, phone, email, or source</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg flex items-center gap-2">
          <AlertCircle size={16} />
          Error: {error}
        </div>
      )}

      <form onSubmit={handleSearch} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
        <div className="relative">
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-stemx-gray" />
          <input
            type="text"
            placeholder="Type lead number (e.g. 5), name, phone, email, or source..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-stemx-secondary focus:border-transparent transition-all text-lg"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-stemx-gray self-center mr-1">Filter by class:</span>
          <button
            type="button"
            onClick={() => handleClassChange('All')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
              classification === 'All'
                ? 'bg-stemx-dark text-white border-stemx-dark'
                : 'bg-white text-stemx-gray border-gray-200 hover:border-stemx-gray'
            }`}
          >
            All
          </button>
          {CLASSIFICATIONS.map(c => (
            <button
              key={c}
              type="button"
              onClick={() => handleClassChange(c)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                classification === c
                  ? 'bg-stemx-secondary text-white border-transparent'
                  : 'bg-white text-stemx-gray border-gray-200 hover:border-stemx-gray'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </form>

      {loading && (
        <div className="text-center py-8">
          <div className="inline-block w-6 h-6 border-2 border-stemx-secondary border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {searched && !loading && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <p className="text-sm text-stemx-gray">
              {leads.length} result{leads.length !== 1 ? 's' : ''} found
            </p>
          </div>
          {leads.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-stemx-gray text-sm">No leads match your search</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {leads.map(l => (
                <div
                  key={l.id}
                  onClick={() => navigate(`/lead/${l.id}`)}
                  className="flex items-center gap-4 p-4 hover:bg-stemx-light/30 cursor-pointer transition-colors"
                >
                  <div className="w-10 h-10 bg-stemx-secondary/10 rounded-lg flex items-center justify-center">
                    <span className="text-sm font-bold text-stemx-secondary">#{l.id}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-stemx-dark">{l.name}</p>
                    <div className="flex items-center gap-3 mt-0.5">
                      {l.phone && <span className="text-xs text-stemx-gray">{l.phone}</span>}
                      {l.email && <span className="text-xs text-stemx-gray">{l.email}</span>}
                    </div>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${classBadgeColors[l.classification] || 'bg-gray-100 text-gray-700'}`}>
                    {l.classification}
                  </span>
                  <span className="text-xs text-stemx-gray">
                    {format(new Date(l.created_at), 'MMM dd')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
