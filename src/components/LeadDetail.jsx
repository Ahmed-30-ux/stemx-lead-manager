import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLeadStore } from '../store/useLeadStore';
import { api } from '../services/api';
import { format } from 'date-fns';
import {
  ArrowLeft, Phone, Mail, Tag, Calendar, BookOpen,
  MessageSquare, Clock, Plus, Trash2, CheckCircle2,
  Circle, Save, X, Edit2
} from 'lucide-react';

const classColors = {
  'High Paying': 'bg-stemx-highpaying',
  'Budget': 'bg-stemx-budget',
  'Online': 'bg-stemx-online',
  'In House': 'bg-stemx-inhouse',
  'Partners': 'bg-stemx-partner',
};

const classBadgeColors = {
  'High Paying': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  'Budget': 'bg-amber-100 text-amber-700 border-amber-200',
  'Online': 'bg-violet-100 text-violet-700 border-violet-200',
  'In House': 'bg-blue-100 text-blue-700 border-blue-200',
  'Partners': 'bg-pink-100 text-pink-700 border-pink-200',
};

export default function LeadDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { CLASSIFICATIONS, STATUSES } = useLeadStore();

  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);

  const [editingField, setEditingField] = useState(null);
  const [editValues, setEditValues] = useState({});
  const [newNote, setNewNote] = useState('');
  const [newCourse, setNewCourse] = useState({ name: '', date: '', completed: false });
  const [courseCatalog, setCourseCatalog] = useState([]);
  const [newFollowUp, setNewFollowUp] = useState({ date: '', time: '', note: '' });
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [showFollowUpForm, setShowFollowUpForm] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    loadLead();
  }, [id]);

  const loadLead = async () => {
    setLoading(true);
    try {
      const [leadData, catalogData] = await Promise.all([
        api.leads.get(id),
        api.courses.list()
      ]);
      setLead(leadData);
      setCourseCatalog(catalogData);
    } catch (err) {
      console.error(err);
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

  if (!lead) {
    return (
      <div className="text-center py-20">
        <p className="text-stemx-gray text-lg">Lead not found</p>
        <button onClick={() => navigate('/leads')} className="text-stemx-secondary mt-4 hover:underline text-sm">
          Back to leads
        </button>
      </div>
    );
  }

  const startEdit = (field) => {
    setEditingField(field);
    setEditValues({ [field]: lead[field] });
  };

  const saveEdit = async () => {
    await api.leads.update(lead.id, editValues);
    setLead({ ...lead, ...editValues });
    setEditingField(null);
  };

  const handleAddNote = async () => {
    if (!newNote.trim()) return;
    await api.leads.addNote(lead.id, newNote.trim());
    setNewNote('');
    loadLead();
  };

  const handleDeleteNote = async (noteId) => {
    await api.leads.deleteNote(lead.id, noteId);
    loadLead();
  };

  const handleAddCourse = async () => {
    if (!newCourse.name.trim()) return;
    await api.leads.addCourse(lead.id, newCourse);
    setNewCourse({ name: '', date: '', completed: false });
    setShowCourseForm(false);
    loadLead();
  };

  const handleDeleteCourse = async (courseId) => {
    await api.leads.deleteCourse(lead.id, courseId);
    loadLead();
  };

  const handleAddFollowUp = async () => {
    if (!newFollowUp.date) return;
    await api.leads.addFollowUp(lead.id, newFollowUp);
    setNewFollowUp({ date: '', time: '', note: '' });
    setShowFollowUpForm(false);
    loadLead();
  };

  const handleUpdateFollowUp = async (followUpId, updates) => {
    await api.leads.updateFollowUp(lead.id, followUpId, updates);
    loadLead();
  };

  const handleDeleteFollowUp = async (followUpId) => {
    await api.leads.deleteFollowUp(lead.id, followUpId);
    loadLead();
  };

  const handleDeleteLead = async () => {
    try {
      await api.leads.delete(lead.id);
      navigate('/leads');
    } catch (err) {
      alert('Delete failed: ' + err.message);
    }
  };

  const pendingFollowUps = lead.followUps?.filter(f => f.status === 'Pending') || [];
  const completedFollowUps = lead.followUps?.filter(f => f.status !== 'Pending') || [];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-stemx-gray hover:text-stemx-dark text-sm transition-colors"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className={`w-14 h-14 ${classColors[lead.classification]} rounded-xl flex items-center justify-center text-white text-xl font-bold shadow-lg`}>
              #{lead.id}
            </div>
            <div>
              {editingField === 'name' ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editValues.name}
                    onChange={(e) => setEditValues({ name: e.target.value })}
                    className="text-xl font-bold text-stemx-dark border-b-2 border-stemx-secondary focus:outline-none bg-transparent px-1"
                    autoFocus
                    onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
                  />
                  <button onClick={saveEdit} className="text-stemx-success hover:text-green-600"><Save size={16} /></button>
                  <button onClick={() => setEditingField(null)} className="text-stemx-gray hover:text-stemx-danger"><X size={16} /></button>
                </div>
              ) : (
                <h1
                  className="text-xl font-bold text-stemx-dark cursor-pointer hover:text-stemx-secondary transition-colors flex items-center gap-2"
                  onClick={() => startEdit('name')}
                >
                  {lead.name}
                  <Edit2 size={14} className="text-stemx-gray" />
                </h1>
              )}
              <p className="text-xs text-stemx-gray mt-0.5">
                Added on {format(new Date(lead.created_at), 'EEEE, MMMM dd, yyyy')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {editingField === 'classification' ? (
              <div className="flex items-center gap-2">
                <select
                  value={editValues.classification}
                  onChange={(e) => setEditValues({ classification: e.target.value })}
                  className="text-sm border border-stemx-secondary rounded-lg px-3 py-1.5 focus:outline-none bg-white"
                >
                  {CLASSIFICATIONS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <button onClick={saveEdit} className="text-stemx-success"><Save size={16} /></button>
                <button onClick={() => setEditingField(null)} className="text-stemx-gray"><X size={16} /></button>
              </div>
            ) : (
              <span
                onClick={() => startEdit('classification')}
                className={`text-xs px-3 py-1.5 rounded-full font-medium border cursor-pointer hover:opacity-80 transition-opacity ${classBadgeColors[lead.classification]}`}
              >
                {lead.classification}
              </span>
            )}
            {editingField === 'status' ? (
              <div className="flex items-center gap-2">
                <select
                  value={editValues.status}
                  onChange={(e) => setEditValues({ status: e.target.value })}
                  className="text-sm border border-stemx-secondary rounded-lg px-3 py-1.5 focus:outline-none bg-white"
                >
                  {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <button onClick={saveEdit} className="text-stemx-success"><Save size={16} /></button>
                <button onClick={() => setEditingField(null)} className="text-stemx-gray"><X size={16} /></button>
              </div>
            ) : (
              <span
                onClick={() => startEdit('status')}
                className="text-xs px-3 py-1.5 rounded-full font-medium bg-gray-100 text-stemx-gray cursor-pointer hover:opacity-80 transition-opacity"
              >
                {lead.status}
              </span>
            )}
            <button
              onClick={() => setConfirmDelete(true)}
              className="p-2 rounded-lg hover:bg-red-50 text-stemx-gray hover:text-red-600 transition-colors ml-2"
              title="Delete Lead"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <InfoItem icon={Phone} label="Phone" value={lead.phone} field="phone" editingField={editingField} editValues={editValues} setEditValues={setEditValues} startEdit={startEdit} saveEdit={saveEdit} cancelEdit={() => setEditingField(null)} />
          <InfoItem icon={Mail} label="Email" value={lead.email} field="email" editingField={editingField} editValues={editValues} setEditValues={setEditValues} startEdit={startEdit} saveEdit={saveEdit} cancelEdit={() => setEditingField(null)} />
          <InfoItem icon={Tag} label="Source" value={lead.source} field="source" editingField={editingField} editValues={editValues} setEditValues={setEditValues} startEdit={startEdit} saveEdit={saveEdit} cancelEdit={() => setEditingField(null)} />
        </div>
      </div>

      {lead.activity && lead.activity.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-stemx-dark mb-4 flex items-center gap-2">
            <Clock size={18} />
            Activity Log
          </h2>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {lead.activity.map(a => (
              <div key={a.id} className="flex items-start gap-3 text-sm">
                <div className="w-2 h-2 bg-stemx-secondary rounded-full mt-1.5 flex-shrink-0" />
                <div>
                  <p className="text-stemx-dark">{a.details}</p>
                  <p className="text-xs text-stemx-gray">{format(new Date(a.created_at), 'MMM dd, yyyy h:mm a')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-stemx-dark flex items-center gap-2">
              <MessageSquare size={18} />
              Notes ({lead.notes?.length || 0})
            </h2>
          </div>
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              placeholder="Add a note..."
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
              className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-stemx-secondary"
            />
            <button onClick={handleAddNote} className="bg-stemx-secondary text-white px-3 py-2 rounded-lg text-sm hover:bg-stemx-primary transition-colors">
              <Plus size={16} />
            </button>
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {(!lead.notes || lead.notes.length === 0) ? (
              <p className="text-sm text-stemx-gray text-center py-4">No notes yet</p>
            ) : (
              lead.notes.map(n => (
                <div key={n.id} className="bg-gray-50 rounded-lg p-3 group">
                  <p className="text-sm text-stemx-dark">{n.text}</p>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-[11px] text-stemx-gray">{format(new Date(n.created_at), 'MMM dd, yyyy h:mm a')}</p>
                    <button onClick={() => handleDeleteNote(n.id)} className="text-stemx-gray hover:text-stemx-danger opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-stemx-dark flex items-center gap-2">
              <BookOpen size={18} />
              Courses ({lead.courses?.length || 0})
            </h2>
            <button onClick={() => setShowCourseForm(!showCourseForm)} className="text-stemx-secondary hover:text-stemx-primary text-sm flex items-center gap-1">
              <Plus size={14} />
              Add
            </button>
          </div>
          {showCourseForm && (
            <div className="bg-stemx-light/50 rounded-lg p-4 mb-4 space-y-3 border border-stemx-accent/20">
              {courseCatalog.length > 0 ? (
                <div>
                  <label className="block text-xs text-stemx-gray mb-1">Select from catalog</label>
                  <select value={newCourse.name} onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-stemx-secondary bg-white">
                    <option value="">-- Choose a course --</option>
                    {courseCatalog.map(c => (
                      <option key={c.id} value={c.name}>{c.name}{c.price ? ` (${c.price})` : ''}</option>
                    ))}
                  </select>
                  <p className="text-[11px] text-stemx-gray mt-1">Or type a custom name below</p>
                </div>
              ) : null}
              <input type="text" placeholder="Course name" value={newCourse.name} onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-stemx-secondary" />
              <input type="date" value={newCourse.date} onChange={(e) => setNewCourse({ ...newCourse, date: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-stemx-secondary" />
              <label className="flex items-center gap-2 text-sm text-stemx-dark cursor-pointer">
                <input type="checkbox" checked={newCourse.completed} onChange={(e) => setNewCourse({ ...newCourse, completed: e.target.checked })} className="rounded border-gray-300 text-stemx-secondary focus:ring-stemx-secondary" />
                Completed
              </label>
              <div className="flex gap-2">
                <button onClick={handleAddCourse} className="bg-stemx-secondary text-white px-4 py-1.5 rounded-lg text-sm hover:bg-stemx-primary transition-colors">Save</button>
                <button onClick={() => setShowCourseForm(false)} className="text-stemx-gray text-sm px-3 py-1.5">Cancel</button>
              </div>
            </div>
          )}
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {(!lead.courses || lead.courses.length === 0) ? (
              <p className="text-sm text-stemx-gray text-center py-4">No courses recorded</p>
            ) : (
              lead.courses.map(c => (
                <div key={c.id} className="flex items-center gap-3 bg-gray-50 rounded-lg p-3 group">
                  {c.completed ? <CheckCircle2 size={16} className="text-stemx-success flex-shrink-0" /> : <Circle size={16} className="text-stemx-gray flex-shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-stemx-dark truncate">{c.name}</p>
                    {c.date && <p className="text-[11px] text-stemx-gray">{format(new Date(c.date), 'MMM dd, yyyy')}</p>}
                  </div>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full ${c.completed ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                    {c.completed ? 'Done' : 'Pending'}
                  </span>
                  <button onClick={() => handleDeleteCourse(c.id)} className="text-stemx-gray hover:text-stemx-danger opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 size={12} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-stemx-dark flex items-center gap-2">
            <Clock size={18} />
            Follow-ups ({pendingFollowUps.length} pending)
          </h2>
          <button onClick={() => setShowFollowUpForm(!showFollowUpForm)} className="bg-stemx-secondary text-white px-3 py-1.5 rounded-lg text-sm flex items-center gap-1 hover:bg-stemx-primary transition-colors">
            <Plus size={14} />
            Schedule Follow-up
          </button>
        </div>
        {showFollowUpForm && (
          <div className="bg-stemx-light/50 rounded-lg p-4 mb-4 grid grid-cols-1 md:grid-cols-3 gap-3 border border-stemx-accent/20">
            <input type="date" value={newFollowUp.date} onChange={(e) => setNewFollowUp({ ...newFollowUp, date: e.target.value })} className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-stemx-secondary" />
            <input type="time" value={newFollowUp.time} onChange={(e) => setNewFollowUp({ ...newFollowUp, time: e.target.value })} className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-stemx-secondary" />
            <input type="text" placeholder="Note (e.g. Call about course)" value={newFollowUp.note} onChange={(e) => setNewFollowUp({ ...newFollowUp, note: e.target.value })} className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-stemx-secondary" />
            <div className="md:col-span-3 flex gap-2">
              <button onClick={handleAddFollowUp} className="bg-stemx-secondary text-white px-4 py-1.5 rounded-lg text-sm hover:bg-stemx-primary transition-colors">Schedule</button>
              <button onClick={() => setShowFollowUpForm(false)} className="text-stemx-gray text-sm px-3 py-1.5">Cancel</button>
            </div>
          </div>
        )}

        {pendingFollowUps.length > 0 && (
          <div className="mb-4">
            <p className="text-xs font-semibold text-stemx-gray uppercase tracking-wider mb-2">Pending</p>
            <div className="space-y-2">
              {pendingFollowUps.sort((a, b) => new Date(a.date) - new Date(b.date)).map(f => (
                <div key={f.id} className="flex items-center gap-3 bg-amber-50 border border-amber-100 rounded-lg p-3 group">
                  <Calendar size={16} className="text-amber-500 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-stemx-dark">
                      {format(new Date(f.date), 'MMM dd, yyyy')}
                      {f.time && ` at ${f.time}`}
                    </p>
                    {f.note && <p className="text-xs text-stemx-gray mt-0.5">{f.note}</p>}
                  </div>
                  <button onClick={() => handleUpdateFollowUp(f.id, { status: 'Completed' })} className="text-stemx-success hover:text-green-600 transition-colors" title="Mark Complete">
                    <CheckCircle2 size={16} />
                  </button>
                  <button onClick={() => handleDeleteFollowUp(f.id)} className="text-stemx-gray hover:text-stemx-danger opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {completedFollowUps.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-stemx-gray uppercase tracking-wider mb-2">Completed</p>
            <div className="space-y-2">
              {completedFollowUps.map(f => (
                <div key={f.id} className="flex items-center gap-3 bg-gray-50 rounded-lg p-3 opacity-60 group">
                  <CheckCircle2 size={16} className="text-stemx-success flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-stemx-dark line-through">
                      {format(new Date(f.date), 'MMM dd, yyyy')}
                      {f.time && ` at ${f.time}`}
                    </p>
                    {f.note && <p className="text-xs text-stemx-gray">{f.note}</p>}
                  </div>
                  <button onClick={() => handleUpdateFollowUp(f.id, { status: 'Pending' })} className="text-stemx-gray hover:text-stemx-secondary opacity-0 group-hover:opacity-100 transition-opacity text-xs">Reopen</button>
                  <button onClick={() => handleDeleteFollowUp(f.id)} className="text-stemx-gray hover:text-stemx-danger opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {(!lead.followUps || lead.followUps.length === 0) && (
          <p className="text-sm text-stemx-gray text-center py-4">No follow-ups scheduled</p>
        )}
      </div>

      {confirmDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full mx-4 shadow-2xl">
            <h3 className="text-lg font-semibold text-stemx-dark mb-2">Delete Lead #{lead.id}?</h3>
            <p className="text-sm text-stemx-gray mb-6">
              This will permanently delete {lead.name} and all their data. This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setConfirmDelete(false)} className="px-4 py-2 text-sm font-medium text-stemx-gray hover:text-stemx-dark transition-colors">Cancel</button>
              <button onClick={handleDeleteLead} className="px-4 py-2 bg-red-500 text-white text-sm font-medium rounded-lg hover:bg-red-600 transition-colors">Delete Permanently</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoItem({ icon: Icon, label, value, field, editingField, editValues, setEditValues, startEdit, saveEdit, cancelEdit }) {
  if (editingField === field) {
    return (
      <div className="flex items-center gap-2 bg-stemx-light/50 rounded-lg p-3">
        <Icon size={16} className="text-stemx-secondary flex-shrink-0" />
        <div className="flex-1">
          <p className="text-[11px] text-stemx-gray">{label}</p>
          <input type="text" value={editValues[field] || ''} onChange={(e) => setEditValues({ ...editValues, [field]: e.target.value })} className="w-full text-sm font-medium text-stemx-dark border-b border-stemx-secondary focus:outline-none bg-transparent px-0" autoFocus onKeyDown={(e) => e.key === 'Enter' && saveEdit()} />
        </div>
        <button onClick={saveEdit} className="text-stemx-success"><Save size={14} /></button>
        <button onClick={cancelEdit} className="text-stemx-gray"><X size={14} /></button>
      </div>
    );
  }

  return (
    <div onClick={() => startEdit(field)} className="flex items-center gap-3 bg-gray-50 rounded-lg p-3 cursor-pointer hover:bg-stemx-light/50 transition-colors group">
      <Icon size={16} className="text-stemx-secondary flex-shrink-0" />
      <div className="min-w-0">
        <p className="text-[11px] text-stemx-gray">{label}</p>
        <p className="text-sm font-medium text-stemx-dark truncate">{value || 'Click to add'}</p>
      </div>
      <Edit2 size={12} className="text-stemx-gray opacity-0 group-hover:opacity-100 ml-auto transition-opacity flex-shrink-0" />
    </div>
  );
}
