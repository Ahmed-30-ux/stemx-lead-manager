import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const CLASSIFICATIONS = ['High Paying', 'Budget', 'Online', 'In House', 'Partners'];
const STATUSES = ['New', 'Contacted', 'Interested', 'Follow-up', 'Converted', 'Lost'];

export function useLeadStore() {
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchLeads = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const data = await api.leads.list(params);
      setLeads(data);
    } catch (err) {
      console.error('Failed to fetch leads:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const data = await api.leads.stats();
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  }, []);

  const addLead = useCallback(async (leadData) => {
    const lead = await api.leads.create(leadData);
    setLeads(prev => [lead, ...prev]);
    fetchStats();
    return lead;
  }, [fetchStats]);

  const updateLead = useCallback(async (id, updates) => {
    const updated = await api.leads.update(id, updates);
    setLeads(prev => prev.map(l => l.id === id ? { ...l, ...updated } : l));
    fetchStats();
    return updated;
  }, [fetchStats]);

  const deleteLead = useCallback(async (id) => {
    await api.leads.delete(id);
    setLeads(prev => prev.filter(l => l.id !== id));
    fetchStats();
  }, [fetchStats]);

  const getLeadById = useCallback(async (id) => {
    return await api.leads.get(id);
  }, []);

  const addNote = useCallback(async (leadId, text) => {
    return await api.leads.addNote(leadId, text);
  }, []);

  const deleteNote = useCallback(async (leadId, noteId) => {
    return await api.leads.deleteNote(leadId, noteId);
  }, []);

  const addCourse = useCallback(async (leadId, data) => {
    return await api.leads.addCourse(leadId, data);
  }, []);

  const deleteCourse = useCallback(async (leadId, courseId) => {
    return await api.leads.deleteCourse(leadId, courseId);
  }, []);

  const addFollowUp = useCallback(async (leadId, data) => {
    return await api.leads.addFollowUp(leadId, data);
  }, []);

  const updateFollowUp = useCallback(async (leadId, followUpId, data) => {
    return await api.leads.updateFollowUp(leadId, followUpId, data);
  }, []);

  const deleteFollowUp = useCallback(async (leadId, followUpId) => {
    return await api.leads.deleteFollowUp(leadId, followUpId);
  }, []);

  return {
    leads,
    stats,
    loading,
    fetchLeads,
    fetchStats,
    addLead,
    updateLead,
    deleteLead,
    getLeadById,
    addNote,
    deleteNote,
    addCourse,
    deleteCourse,
    addFollowUp,
    updateFollowUp,
    deleteFollowUp,
    CLASSIFICATIONS,
    STATUSES,
  };
}
