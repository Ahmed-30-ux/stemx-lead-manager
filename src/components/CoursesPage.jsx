import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { BookOpen, Plus, Trash2, Edit2, Save, X } from 'lucide-react';

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', price: '', duration: '' });
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    setLoading(true);
    try {
      const data = await api.courses.list();
      setCourses(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) return;
    try {
      if (editingId) {
        await api.courses.update(editingId, form);
      } else {
        await api.courses.create(form);
      }
      setForm({ name: '', description: '', price: '', duration: '' });
      setEditingId(null);
      setShowForm(false);
      loadCourses();
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleEdit = (course) => {
    setForm({ name: course.name, description: course.description, price: course.price, duration: course.duration });
    setEditingId(course.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.courses.delete(id);
      setConfirmDelete(null);
      loadCourses();
    } catch (err) {
      alert('Delete failed: ' + err.message);
    }
  };

  const startNew = () => {
    setForm({ name: '', description: '', price: '', duration: '' });
    setEditingId(null);
    setShowForm(true);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stemx-dark">Course Catalog</h1>
          <p className="text-stemx-gray text-sm mt-1">{courses.length} course{courses.length !== 1 ? 's' : ''} available</p>
        </div>
        <button onClick={startNew} className="bg-stemx-secondary text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium hover:bg-stemx-primary transition-colors shadow-md">
          <Plus size={16} />
          Add Course
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-stemx-dark mb-4">{editingId ? 'Edit Course' : 'New Course'}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-stemx-dark mb-1.5">Course Name <span className="text-stemx-danger">*</span></label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Python Programming" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-stemx-secondary" autoFocus />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-stemx-dark mb-1.5">Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief description of the course..." rows={2} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-stemx-secondary resize-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-stemx-dark mb-1.5">Price</label>
              <input type="text" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="e.g. Rs. 15,000" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-stemx-secondary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-stemx-dark mb-1.5">Duration</label>
              <input type="text" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="e.g. 3 months" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-stemx-secondary" />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={handleSubmit} className="bg-stemx-secondary text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-stemx-primary transition-colors">
              {editingId ? 'Update' : 'Create'} Course
            </button>
            <button onClick={() => { setShowForm(false); setEditingId(null); }} className="bg-gray-100 text-stemx-dark px-5 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors">
              Cancel
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-32">
          <div className="inline-block w-6 h-6 border-2 border-stemx-secondary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : courses.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
          <BookOpen size={48} className="text-stemx-gray/30 mx-auto mb-4" />
          <p className="text-stemx-gray text-lg">No courses yet</p>
          <p className="text-stemx-gray/60 text-sm mt-1">Add your first course to get started</p>
          <button onClick={startNew} className="mt-4 text-stemx-secondary hover:text-stemx-primary text-sm font-medium">
            + Add Course
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {courses.map(course => (
            <div key={course.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow group">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-stemx-dark truncate">{course.name}</h3>
                  {course.description && <p className="text-sm text-stemx-gray mt-1 line-clamp-2">{course.description}</p>}
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
                  <button onClick={() => handleEdit(course)} className="p-1.5 rounded-lg hover:bg-stemx-light text-stemx-gray hover:text-stemx-secondary transition-colors">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => setConfirmDelete(course.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-stemx-gray hover:text-stemx-danger transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-4 mt-3">
                {course.price && (
                  <span className="text-sm font-semibold text-stemx-secondary">{course.price}</span>
                )}
                {course.duration && (
                  <span className="text-xs px-2 py-1 bg-stemx-light rounded-full text-stemx-primary font-medium">{course.duration}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {confirmDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full mx-4 shadow-2xl">
            <h3 className="text-lg font-semibold text-stemx-dark mb-2">Delete Course?</h3>
            <p className="text-sm text-stemx-gray mb-6">This action cannot be undone.</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setConfirmDelete(null)} className="px-4 py-2 text-sm font-medium text-stemx-gray hover:text-stemx-dark transition-colors">Cancel</button>
              <button onClick={() => handleDelete(confirmDelete)} className="px-4 py-2 bg-red-500 text-white text-sm font-medium rounded-lg hover:bg-red-600 transition-colors">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
