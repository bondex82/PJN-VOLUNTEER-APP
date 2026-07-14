import React, { useState } from 'react';
import { User, Event, Task, Notification, Incident, CampaignConfig } from '../types';
import { 
  LayoutDashboard, 
  Users, 
  Megaphone, 
  CalendarPlus, 
  ClipboardList, 
  AlertTriangle, 
  LogOut, 
  CheckCircle2,
  Send,
  Plus,
  Settings,
  Search,
  Filter,
  X,
  Trash2,
  Edit2,
  Menu
} from 'lucide-react';

interface AdminDashboardProps {
  users: User[];
  events: Event[];
  tasks: Task[];
  notifications: Notification[];
  incidents: Incident[];
  campaignConfig: CampaignConfig;
  onUpdateConfig: (config: CampaignConfig) => void;
  onAddNotification: (n: Omit<Notification, 'id'>) => void;
  onUpdateNotification: (id: string, updatedNotification: Partial<Notification>) => void;
  onDeleteNotification: (id: string) => void;
  onAddEvent: (e: Omit<Event, 'id'>) => void;
  onUpdateEvent: (id: string, updatedEvent: Partial<Event>) => void;
  onDeleteEvent: (id: string) => void;
  onAddTask: (t: Omit<Task, 'id'>) => void;
  onUpdateTask: (id: string, updatedTask: Partial<Task>) => void;
  onDeleteTask: (id: string) => void;
  onToggleTask: (id: string, status: 'Pending' | 'Completed') => void;
  onResolveIncident: (id: string, resolved: boolean) => void;
  onDeleteIncident: (id: string) => void;
  onLogout: () => void;
}

export default function AdminDashboard({ 
  users, events, tasks, notifications, incidents, 
  campaignConfig, onUpdateConfig, onAddNotification, onUpdateNotification, onDeleteNotification, onAddEvent, onUpdateEvent, onDeleteEvent, onAddTask, onUpdateTask, onDeleteTask, onToggleTask, onResolveIncident, onDeleteIncident, onLogout 
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Form states
  const [notifForm, setNotifForm] = useState({ title: '', message: '', type: 'Message' as Notification['type'] });
  const [editingNotificationId, setEditingNotificationId] = useState<string | null>(null);
  const [eventForm, setEventForm] = useState({ title: '', type: 'Rally' as Event['type'], date: '', location: '' });
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', type: 'Sensitization' as Task['type'], dueDate: '', assignedTo: 'All', assignedToType: 'All' as Task['assignedToType'] });
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [configForm, setConfigForm] = useState<CampaignConfig>(campaignConfig);

  // Sync config form with state loaded from firebase
  React.useEffect(() => {
    setConfigForm(campaignConfig);
  }, [campaignConfig]);

  // Custom toast and confirm states to bypass sandboxed iframe alert/confirm limitations
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  React.useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Volunteer filter states
  const [volQuery, setVolQuery] = useState('');
  const [volLga, setVolLga] = useState('All');
  const [volWard, setVolWard] = useState('All');
  const [volAvailability, setVolAvailability] = useState('All');

  // Compute unique values for filters
  const uniqueLgas = Array.from(new Set(users.map(u => u.lga).filter(Boolean).map(l => l.trim()))).sort();
  const uniqueWards = Array.from(new Set(users.map(u => u.ward).filter(Boolean).map(w => w.trim()))).sort();
  const uniqueAvailabilities = Array.from(new Set(users.map(u => u.availability).filter(Boolean).map(a => a.trim()))).sort();

  // Filtered users list
  const filteredUsers = users.filter(u => {
    const query = volQuery.toLowerCase().trim();
    if (query) {
      const nameMatch = u.fullName?.toLowerCase().includes(query);
      const phoneMatch = u.phoneNumber?.toLowerCase().includes(query);
      const usernameMatch = u.username?.toLowerCase().includes(query);
      const idMatch = u.digitalId?.toLowerCase().includes(query);
      const skillsMatch = u.skills?.toLowerCase().includes(query);
      const occupationMatch = u.occupation?.toLowerCase().includes(query);
      const lgaMatch = u.lga?.toLowerCase().includes(query);
      const wardMatch = u.ward?.toLowerCase().includes(query);
      
      if (!nameMatch && !phoneMatch && !usernameMatch && !idMatch && !skillsMatch && !occupationMatch && !lgaMatch && !wardMatch) {
        return false;
      }
    }

    if (volLga !== 'All' && u.lga?.trim() !== volLga) {
      return false;
    }

    if (volWard !== 'All' && u.ward?.trim() !== volWard) {
      return false;
    }

    if (volAvailability !== 'All' && u.availability?.trim() !== volAvailability) {
      return false;
    }

    return true;
  });

  // Task filter states
  const [taskQuery, setTaskQuery] = useState('');
  const [taskStatusFilter, setTaskStatusFilter] = useState<'All' | 'Pending' | 'Completed'>('All');
  const [taskTypeFilter, setTaskTypeFilter] = useState<string>('All');
  const [taskAssigneeTypeFilter, setTaskAssigneeTypeFilter] = useState<string>('All');

  // Filtered tasks list
  const filteredTasks = tasks.filter(t => {
    const query = taskQuery.toLowerCase().trim();
    if (query) {
      const titleMatch = t.title?.toLowerCase().includes(query);
      const descMatch = t.description?.toLowerCase().includes(query);
      const assignMatch = t.assignedTo?.toLowerCase().includes(query);
      if (!titleMatch && !descMatch && !assignMatch) {
        return false;
      }
    }
    if (taskStatusFilter !== 'All' && t.status !== taskStatusFilter) {
      return false;
    }
    if (taskTypeFilter !== 'All' && t.type !== taskTypeFilter) {
      return false;
    }
    if (taskAssigneeTypeFilter !== 'All' && t.assignedToType !== taskAssigneeTypeFilter) {
      return false;
    }
    return true;
  });

  React.useEffect(() => {
    setConfigForm(campaignConfig);
  }, [campaignConfig]);

  const handleNotifSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingNotificationId) {
      onUpdateNotification(editingNotificationId, {
        ...notifForm,
      });
      setToast({ message: 'Notification updated successfully!', type: 'success' });
      setEditingNotificationId(null);
    } else {
      onAddNotification({
        ...notifForm,
        date: new Date().toISOString(),
        read: false
      });
      setToast({ message: 'Notification sent to all volunteers!', type: 'success' });
    }
    setNotifForm({ title: '', message: '', type: 'Message' });
  };

  const handleEditNotifClick = (notif: Notification) => {
    setNotifForm({
      title: notif.title,
      message: notif.message,
      type: notif.type,
    });
    setEditingNotificationId(notif.id);
  };

  const handleEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const eventPayload = {
      ...eventForm,
      date: new Date(eventForm.date).toISOString()
    };

    if (editingEventId) {
      onUpdateEvent(editingEventId, eventPayload);
      setToast({ message: 'Event updated successfully!', type: 'success' });
      setEditingEventId(null);
    } else {
      onAddEvent({
        ...eventPayload,
        rsvp: false
      });
      setToast({ message: 'Event published successfully!', type: 'success' });
    }
    setEventForm({ title: '', type: 'Rally', date: '', location: '' });
  };

  const handleEditEventClick = (event: Event) => {
    let formattedDate = '';
    try {
      const dateObj = new Date(event.date);
      if (!isNaN(dateObj.getTime())) {
        const year = dateObj.getFullYear();
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        const hours = String(dateObj.getHours()).padStart(2, '0');
        const minutes = String(dateObj.getMinutes()).padStart(2, '0');
        formattedDate = `${year}-${month}-${day}T${hours}:${minutes}`;
      }
    } catch (err) {
      console.error(err);
    }

    setEventForm({
      title: event.title,
      type: event.type,
      date: formattedDate,
      location: event.location,
    });
    setEditingEventId(event.id);
  };

  const handleTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const taskPayload = {
      ...taskForm,
      dueDate: new Date(taskForm.dueDate).toISOString()
    };

    if (editingTaskId) {
      onUpdateTask(editingTaskId, taskPayload);
      setToast({ message: 'Task updated successfully!', type: 'success' });
      setEditingTaskId(null);
    } else {
      onAddTask({
        ...taskPayload,
        status: 'Pending'
      });
      setToast({ message: 'Task assigned to volunteers!', type: 'success' });
    }
    setTaskForm({ title: '', description: '', type: 'Sensitization', dueDate: '', assignedTo: 'All', assignedToType: 'All' });
  };

  const handleEditTaskClick = (task: Task) => {
    // Format date string to YYYY-MM-DD for input[type="date"]
    let formattedDate = '';
    try {
      const dateObj = new Date(task.dueDate);
      if (!isNaN(dateObj.getTime())) {
        const year = dateObj.getFullYear();
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        formattedDate = `${year}-${month}-${day}`;
      }
    } catch (e) {
      console.error(e);
    }

    setTaskForm({
      title: task.title,
      description: task.description,
      type: task.type,
      dueDate: formattedDate,
      assignedTo: task.assignedTo,
      assignedToType: task.assignedToType,
    });
    setEditingTaskId(task.id);
  };

  const tabs = [
    { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
    { id: 'volunteers', icon: Users, label: 'Volunteers' },
    { id: 'broadcast', icon: Megaphone, label: 'Broadcast' },
    { id: 'events', icon: CalendarPlus, label: 'Events' },
    { id: 'tasks', icon: ClipboardList, label: 'Tasks' },
    { id: 'incidents', icon: AlertTriangle, label: 'Incidents' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row w-full relative">
      
      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between bg-slate-900 text-white px-5 py-4 border-b border-slate-800 sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl transition-all active:scale-95"
            aria-label="Open Admin Menu"
          >
            <Menu size={22} />
          </button>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-white flex items-center">
              Campaign HQ
            </h1>
            <p className="text-[10px] text-blue-400 uppercase tracking-widest font-bold">Admin Portal</p>
          </div>
        </div>
        <button 
          onClick={onLogout} 
          className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl transition-all text-slate-400 hover:text-white"
          title="Sign Out"
        >
          <LogOut size={18} />
        </button>
      </div>

      {/* Static Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 bg-slate-900 text-white flex-col shadow-xl z-20 shrink-0">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center">
            <span className="bg-blue-600 p-1.5 rounded-lg mr-3 shadow-sm">
              <Users size={20} className="text-white" />
            </span>
            Campaign HQ
          </h1>
          <p className="text-slate-400 text-xs mt-2 uppercase tracking-widest font-semibold">Admin Portal</p>
        </div>
        
        <nav className="flex-1 py-6 space-y-1 px-3">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={18} className="mr-3" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={onLogout}
            className="w-full flex items-center px-4 py-3 text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
          >
            <LogOut size={18} className="mr-3" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Backdrop */}
      {isMobileMenuOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity duration-300"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Drawer Panel */}
      <div className={`md:hidden fixed top-0 left-0 h-full w-[280px] bg-slate-900 text-white shadow-2xl z-50 flex flex-col justify-between transition-transform duration-300 ease-out transform ${
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div>
          <div className="p-6 border-b border-slate-800 relative flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center">
                <span className="bg-blue-600 p-1.5 rounded-lg mr-2.5 shadow-sm">
                  <Users size={16} className="text-white" />
                </span>
                Campaign HQ
              </h1>
              <p className="text-slate-400 text-[10px] mt-1.5 uppercase tracking-widest font-bold">Admin Portal</p>
            </div>
            <button 
              onClick={() => setIsMobileMenuOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Close menu"
            >
              <X size={18} />
            </button>
          </div>

          <nav className="py-6 space-y-1 px-3">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                    isActive 
                      ? 'bg-blue-600 text-white shadow-md' 
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon size={18} className="mr-3" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-950/20">
          <button 
            onClick={() => {
              setIsMobileMenuOpen(false);
              onLogout();
            }}
            className="w-full flex items-center px-4 py-3 text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
          >
            <LogOut size={18} className="mr-3" />
            Sign Out
          </button>
          <div className="text-[9px] text-slate-500 font-semibold text-center mt-4">
            🛡️ HQ Command Panel
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto w-full max-w-7xl mx-auto h-screen">
        
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Campaign Overview</h2>
              <p className="text-gray-500 mt-1">Real-time statistics and field updates.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
                <div className="bg-blue-50 p-4 rounded-xl text-blue-600">
                  <Users size={28} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Volunteers</p>
                  <h3 className="text-2xl font-bold text-gray-900">{users.length}</h3>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
                <div className="bg-emerald-50 p-4 rounded-xl text-emerald-600">
                  <CheckCircle2 size={28} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Completed Tasks</p>
                  <h3 className="text-2xl font-bold text-gray-900">{tasks.filter(t => t.status === 'Completed').length}</h3>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
                <div className="bg-purple-50 p-4 rounded-xl text-purple-600">
                  <CalendarPlus size={28} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Upcoming Events</p>
                  <h3 className="text-2xl font-bold text-gray-900">{events.length}</h3>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
                <div className="bg-red-50 p-4 rounded-xl text-red-600">
                  <AlertTriangle size={28} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Reported Incidents</p>
                  <h3 className="text-2xl font-bold text-gray-900">{incidents.length}</h3>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-100">
                <h3 className="text-lg font-bold text-gray-900">Recent Volunteers</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                      <th className="px-6 py-4 font-medium">Name</th>
                      <th className="px-6 py-4 font-medium">Digital ID</th>
                      <th className="px-6 py-4 font-medium">Ward</th>
                      <th className="px-6 py-4 font-medium">Skills</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-6 py-8 text-center text-gray-500">No volunteers registered yet.</td>
                      </tr>
                    ) : (
                      users.slice().reverse().slice(0, 5).map(u => (
                        <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <p className="font-bold text-gray-900">{u.fullName}</p>
                            <p className="text-xs text-gray-500">{u.phoneNumber}</p>
                          </td>
                          <td className="px-6 py-4 font-mono text-sm">{u.digitalId}</td>
                          <td className="px-6 py-4 text-sm">{u.ward}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{u.skills || '-'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'volunteers' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight mb-6">Volunteers Manager</h2>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <h3 className="text-lg font-bold text-gray-900">All Registered Volunteers</h3>
                <span className="text-xs bg-slate-100 text-slate-600 font-semibold px-2.5 py-1 rounded-full border border-slate-200">
                  Total: {users.length}
                </span>
              </div>
              
              {/* Filter Bar */}
              <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex flex-col md:flex-row gap-3 items-center">
                {/* Search input */}
                <div className="relative w-full md:flex-1">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 pointer-events-none">
                    <Search size={16} />
                  </span>
                  <input
                    type="text"
                    value={volQuery}
                    onChange={(e) => setVolQuery(e.target.value)}
                    placeholder="Search name, phone, username, ID, skills, occupation..."
                    className="w-full pl-9 pr-9 py-2 border border-gray-200 rounded-xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400 transition-all"
                  />
                  {volQuery && (
                    <button
                      onClick={() => setVolQuery('')}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                {/* LGA Select */}
                <div className="w-full md:w-48">
                  <select
                    value={volLga}
                    onChange={(e) => setVolLga(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  >
                    <option value="All">All LGAs</option>
                    {uniqueLgas.map(lga => (
                      <option key={lga} value={lga}>{lga}</option>
                    ))}
                  </select>
                </div>

                {/* Ward Select */}
                <div className="w-full md:w-48">
                  <select
                    value={volWard}
                    onChange={(e) => setVolWard(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  >
                    <option value="All">All Wards</option>
                    {uniqueWards.map(ward => (
                      <option key={ward} value={ward}>{ward}</option>
                    ))}
                  </select>
                </div>

                {/* Availability Select */}
                <div className="w-full md:w-48">
                  <select
                    value={volAvailability}
                    onChange={(e) => setVolAvailability(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  >
                    <option value="All">All Availabilities</option>
                    {uniqueAvailabilities.map(av => (
                      <option key={av} value={av}>{av}</option>
                    ))}
                  </select>
                </div>

                {/* Clear button */}
                {(volQuery || volLga !== 'All' || volWard !== 'All' || volAvailability !== 'All') && (
                  <button
                    onClick={() => {
                      setVolQuery('');
                      setVolLga('All');
                      setVolWard('All');
                      setVolAvailability('All');
                    }}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-3 py-2 rounded-xl border border-blue-200 transition-all w-full md:w-auto text-center whitespace-nowrap"
                  >
                    Reset
                  </button>
                )}
              </div>

              {/* Status banner if filtered */}
              {(volQuery || volLga !== 'All' || volWard !== 'All' || volAvailability !== 'All') && (
                <div className="px-6 py-2 bg-blue-50/50 border-b border-gray-100 text-xs text-gray-500 flex items-center justify-between">
                  <span>
                    Showing <strong className="text-blue-700 font-bold">{filteredUsers.length}</strong> of <strong className="text-gray-700 font-bold">{users.length}</strong> volunteers
                  </span>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                      <th className="px-6 py-4 font-medium">Name & Phone</th>
                      <th className="px-6 py-4 font-medium">Username</th>
                      <th className="px-6 py-4 font-medium">Digital ID</th>
                      <th className="px-6 py-4 font-medium">LGA / Ward</th>
                      <th className="px-6 py-4 font-medium">Occupation & Skills</th>
                      <th className="px-6 py-4 font-medium">Availability</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-8 text-center text-gray-500">No volunteers registered yet.</td>
                      </tr>
                    ) : filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-8 text-center text-gray-500">No volunteers match the selected filters.</td>
                      </tr>
                    ) : (
                      filteredUsers.map(u => (
                        <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <p className="font-bold text-gray-900">{u.fullName}</p>
                            <p className="text-xs text-gray-500">{u.phoneNumber}</p>
                          </td>
                          <td className="px-6 py-4 text-sm font-medium text-gray-700">{u.username}</td>
                          <td className="px-6 py-4 font-mono text-sm">{u.digitalId}</td>
                          <td className="px-6 py-4 text-sm">
                            <p className="text-gray-900">{u.lga}</p>
                            <p className="text-xs text-gray-500">{u.ward}</p>
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <p className="text-gray-900">{u.occupation}</p>
                            <p className="text-xs text-gray-500">{u.skills}</p>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">{u.availability}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'broadcast' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Broadcast Center</h2>
              <p className="text-gray-500 mt-1">Send emergency notices, schedule changes, or briefings to all volunteers.</p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
              {/* Left Column: Broadcast form */}
              <div className="xl:col-span-5 bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-6">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <h3 className="text-lg font-bold text-gray-900">
                    {editingNotificationId ? 'Edit Broadcast Message' : 'New Broadcast'}
                  </h3>
                  {editingNotificationId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNotificationId(null);
                        setNotifForm({ title: '', message: '', type: 'Message' });
                      }}
                      className="text-xs text-red-600 hover:text-red-800 font-semibold"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
                <form onSubmit={handleNotifSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Message Type</label>
                    <select 
                      value={notifForm.type}
                      onChange={e => setNotifForm({...notifForm, type: e.target.value as Notification['type']})}
                      className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                    >
                      <option>Message</option>
                      <option>Emergency</option>
                      <option>Schedule</option>
                      <option>Media</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Subject / Title</label>
                    <input 
                      required
                      type="text" 
                      value={notifForm.title}
                      onChange={e => setNotifForm({...notifForm, title: e.target.value})}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" 
                      placeholder="E.g. Urgent Update for All Wards" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Message Body</label>
                    <textarea 
                      required
                      rows={5}
                      value={notifForm.message}
                      onChange={e => setNotifForm({...notifForm, message: e.target.value})}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none" 
                      placeholder="Type your message here..."
                    />
                  </div>
                  <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3.5 rounded-xl hover:bg-blue-700 active:scale-95 transition-all flex justify-center items-center text-sm">
                    {editingNotificationId ? <Edit2 size={18} className="mr-2" /> : <Send size={18} className="mr-2" />}
                    {editingNotificationId ? 'Save Broadcast Changes' : 'Send Notification'}
                  </button>
                </form>
              </div>

              {/* Right Column: Active Broadcasts List */}
              <div className="xl:col-span-7 space-y-4">
                <h3 className="text-lg font-bold text-gray-900 px-1">Broadcast History</h3>
                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
                  {notifications.length === 0 ? (
                    <div className="bg-white p-12 rounded-3xl text-center border border-gray-100 shadow-sm">
                      <Megaphone size={40} className="mx-auto text-gray-300 mb-3" />
                      <p className="text-gray-500 text-sm">No notifications broadcasted yet.</p>
                    </div>
                  ) : (
                    notifications.slice().reverse().map(note => {
                      const isEmergency = note.type === 'Emergency';
                      return (
                        <div key={note.id} className={`p-5 rounded-2xl border bg-white shadow-sm transition-all flex justify-between items-start gap-4 ${isEmergency ? 'border-red-100 bg-red-50/10' : 'border-gray-100'}`}>
                          <div className="space-y-2 min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                                note.type === 'Emergency' ? 'bg-red-100 text-red-700' :
                                note.type === 'Schedule' ? 'bg-amber-100 text-amber-700' :
                                note.type === 'Media' ? 'bg-purple-100 text-purple-700' :
                                'bg-blue-100 text-blue-700'
                              }`}>
                                {note.type}
                              </span>
                              <span className="text-[10px] text-gray-400 font-medium">
                                {new Date(note.date).toLocaleString()}
                              </span>
                            </div>
                            <h4 className="text-sm font-bold text-gray-900 truncate">{note.title}</h4>
                            <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-wrap">{note.message}</p>
                          </div>
                          
                          <div className="flex gap-1 shrink-0">
                            {/* Edit Button */}
                            <button
                              onClick={() => handleEditNotifClick(note)}
                              className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border border-transparent hover:border-blue-100"
                              title="Edit Broadcast"
                            >
                              <Edit2 size={14} />
                            </button>

                            {/* Delete Button */}
                            <button
                              onClick={() => {
                                setConfirmDialog({
                                  isOpen: true,
                                  title: 'Delete Broadcast Notification',
                                  message: `Are you sure you want to delete the broadcast message: "${note.title}"?`,
                                  onConfirm: () => {
                                    onDeleteNotification(note.id);
                                    setConfirmDialog(null);
                                    setToast({ message: 'Broadcast notification deleted.', type: 'success' });
                                  }
                                });
                              }}
                              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all border border-transparent hover:border-red-100"
                              title="Delete Broadcast"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'events' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Events & Rallies Manager</h2>
              <p className="text-gray-500 mt-1">Schedule campaign events, rallies, town halls, or meetings, and monitor attendance.</p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
              {/* Left Column: Create/Edit Event Form */}
              <div className="xl:col-span-5 bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-6">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <h3 className="text-lg font-bold text-gray-900">
                    {editingEventId ? 'Edit Campaign Event' : 'Create Campaign Event'}
                  </h3>
                  {editingEventId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingEventId(null);
                        setEventForm({ title: '', type: 'Rally', date: '', location: '' });
                      }}
                      className="text-xs text-red-600 hover:text-red-800 font-semibold"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
                <form onSubmit={handleEventSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Event Title</label>
                    <input 
                      required
                      type="text" 
                      value={eventForm.title}
                      onChange={e => setEventForm({...eventForm, title: e.target.value})}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" 
                      placeholder="E.g. Central Market Rally" 
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Event Type</label>
                      <select 
                        value={eventForm.type}
                        onChange={e => setEventForm({...eventForm, type: e.target.value as Event['type']})}
                        className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                      >
                        <option>Rally</option>
                        <option>Town Hall</option>
                        <option>Door-to-Door</option>
                        <option>Meeting</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Date & Time</label>
                      <input 
                        required
                        type="datetime-local" 
                        value={eventForm.date}
                        onChange={e => setEventForm({...eventForm, date: e.target.value})}
                        className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" 
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Location</label>
                    <input 
                      required
                      type="text" 
                      value={eventForm.location}
                      onChange={e => setEventForm({...eventForm, location: e.target.value})}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" 
                      placeholder="Address or Landmark" 
                    />
                  </div>
                  <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3.5 rounded-xl hover:bg-blue-700 active:scale-95 transition-all flex justify-center items-center text-sm">
                    {editingEventId ? <Edit2 size={18} className="mr-2" /> : <Plus size={18} className="mr-2" />}
                    {editingEventId ? 'Save Event Changes' : 'Publish Event'}
                  </button>
                </form>
              </div>

              {/* Right Column: Events List */}
              <div className="xl:col-span-7 space-y-4">
                <h3 className="text-lg font-bold text-gray-900 px-1">Upcoming & Past Events</h3>
                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
                  {events.length === 0 ? (
                    <div className="bg-white p-12 rounded-3xl text-center border border-gray-100 shadow-sm">
                      <CalendarPlus size={40} className="mx-auto text-gray-300 mb-3" />
                      <p className="text-gray-500 text-sm">No campaign events published yet.</p>
                    </div>
                  ) : (
                    events.slice().reverse().map(event => {
                      return (
                        <div key={event.id} className="p-5 bg-white rounded-2xl border border-gray-100 shadow-sm transition-all flex justify-between items-start gap-4">
                          <div className="space-y-2 min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="inline-block px-2.5 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-bold rounded-md uppercase tracking-wider">
                                {event.type}
                              </span>
                              {event.rsvp && (
                                <span className="inline-block px-2.5 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-md uppercase tracking-wider">
                                  RSVP Confirmed
                                </span>
                              )}
                            </div>
                            <h4 className="text-sm font-bold text-gray-900 truncate">{event.title}</h4>
                            <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                              <p>📅 {new Date(event.date).toLocaleDateString()}</p>
                              <p>⏰ {new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                              <p className="col-span-2 truncate">📍 {event.location}</p>
                            </div>
                          </div>
                          
                          <div className="flex gap-1 shrink-0">
                            {/* Edit Button */}
                            <button
                              onClick={() => handleEditEventClick(event)}
                              className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border border-transparent hover:border-blue-100"
                              title="Edit Event"
                            >
                              <Edit2 size={14} />
                            </button>

                            {/* Delete Button */}
                            <button
                              onClick={() => {
                                setConfirmDialog({
                                  isOpen: true,
                                  title: 'Delete Event',
                                  message: `Are you sure you want to delete the campaign event: "${event.title}"?`,
                                  onConfirm: () => {
                                    onDeleteEvent(event.id);
                                    setConfirmDialog(null);
                                    setToast({ message: 'Campaign event deleted.', type: 'success' });
                                  }
                                });
                              }}
                              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all border border-transparent hover:border-red-100"
                              title="Delete Event"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Campaign Tasks Manager</h2>
              <p className="text-gray-500 mt-1">Assign, track, filter, and manage volunteer activities.</p>
            </div>

            {/* Quick Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
                <div className="bg-blue-50 p-4 rounded-xl text-blue-600">
                  <ClipboardList size={24} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Assigned Tasks</p>
                  <h3 className="text-2xl font-bold text-gray-900">{tasks.length}</h3>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
                <div className="bg-amber-50 p-4 rounded-xl text-amber-600 flex items-center justify-center font-bold text-lg">
                  ⚠️
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Pending Tasks</p>
                  <h3 className="text-2xl font-bold text-gray-900">{tasks.filter(t => t.status === 'Pending').length}</h3>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
                <div className="bg-emerald-50 p-4 rounded-xl text-emerald-600">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Completed Tasks</p>
                  <h3 className="text-2xl font-bold text-gray-900">{tasks.filter(t => t.status === 'Completed').length}</h3>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
              {/* Left Column: Form to create new task */}
              <div className="xl:col-span-5 bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-6">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <h3 className="text-lg font-bold text-gray-900">
                    {editingTaskId ? 'Edit Campaign Task' : 'Create & Assign New Task'}
                  </h3>
                  {editingTaskId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTaskId(null);
                        setTaskForm({ title: '', description: '', type: 'Sensitization', dueDate: '', assignedTo: 'All', assignedToType: 'All' });
                      }}
                      className="text-xs text-red-600 hover:text-red-800 font-semibold"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
                <form onSubmit={handleTaskSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Task Title</label>
                    <input 
                      required
                      type="text" 
                      value={taskForm.title}
                      onChange={e => setTaskForm({...taskForm, title: e.target.value})}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" 
                      placeholder="E.g. Distribute Flyers in Ward 3" 
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Task Type</label>
                      <select 
                        value={taskForm.type}
                        onChange={e => setTaskForm({...taskForm, type: e.target.value as Task['type']})}
                        className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      >
                        <option>Flyer Distribution</option>
                        <option>Sensitization</option>
                        <option>Logistics</option>
                        <option>Data Collection</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Due Date</label>
                      <input 
                        required
                        type="date" 
                        value={taskForm.dueDate}
                        onChange={e => setTaskForm({...taskForm, dueDate: e.target.value})}
                        className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" 
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Assign By</label>
                      <select 
                        value={taskForm.assignedToType}
                        onChange={e => setTaskForm({...taskForm, assignedToType: e.target.value as Task['assignedToType'], assignedTo: e.target.value === 'All' ? 'All' : ''})}
                        className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      >
                        <option value="All">All Volunteers</option>
                        <option value="LGA">By LGA</option>
                        <option value="Ward">By Ward</option>
                        <option value="Skill">By Skill</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Target Group</label>
                      <input 
                        required
                        type="text" 
                        disabled={taskForm.assignedToType === 'All'}
                        value={taskForm.assignedTo}
                        onChange={e => setTaskForm({...taskForm, assignedTo: e.target.value})}
                        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-100 disabled:text-gray-400" 
                        placeholder={taskForm.assignedToType === 'All' ? 'All Volunteers' : `Enter specific ${taskForm.assignedToType}`} 
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Instructions / Description</label>
                    <textarea 
                      required
                      rows={3}
                      value={taskForm.description}
                      onChange={e => setTaskForm({...taskForm, description: e.target.value})}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none" 
                      placeholder="Provide clear details on what needs to be done..."
                    />
                  </div>
                  <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3.5 rounded-xl hover:bg-blue-700 active:scale-95 transition-all flex justify-center items-center">
                    {editingTaskId ? <Edit2 size={18} className="mr-2" /> : <Plus size={18} className="mr-2" />}
                    {editingTaskId ? 'Save Task Changes' : 'Publish & Assign Task'}
                  </button>
                </form>
              </div>

              {/* Right Column: Dynamic Task List with filters, toggles, deletion */}
              <div className="xl:col-span-7 bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100 pb-4">
                  <h3 className="text-lg font-bold text-gray-900">Task List & Monitoring</h3>
                  <span className="text-xs bg-slate-100 text-slate-600 font-semibold px-2.5 py-1 rounded-full border border-slate-200">
                    Showing: {filteredTasks.length} / {tasks.length}
                  </span>
                </div>

                {/* Filter and Search controls */}
                <div className="flex flex-col gap-3 bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                  {/* Search input */}
                  <div className="relative w-full">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 pointer-events-none">
                      <Search size={16} />
                    </span>
                    <input
                      type="text"
                      value={taskQuery}
                      onChange={(e) => setTaskQuery(e.target.value)}
                      placeholder="Search title, description, or group..."
                      className="w-full pl-9 pr-9 py-2 border border-gray-200 rounded-xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400 transition-all"
                    />
                    {taskQuery && (
                      <button
                        type="button"
                        onClick={() => setTaskQuery('')}
                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>

                  {/* Filter selectors */}
                  <div className="grid grid-cols-3 gap-2">
                    {/* Status filter */}
                    <div>
                      <select
                        value={taskStatusFilter}
                        onChange={(e) => setTaskStatusFilter(e.target.value as any)}
                        className="w-full px-2 py-1.5 border border-gray-200 rounded-xl bg-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      >
                        <option value="All">All Statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>

                    {/* Task type filter */}
                    <div>
                      <select
                        value={taskTypeFilter}
                        onChange={(e) => setTaskTypeFilter(e.target.value)}
                        className="w-full px-2 py-1.5 border border-gray-200 rounded-xl bg-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      >
                        <option value="All">All Types</option>
                        <option value="Flyer Distribution">Flyer Distribution</option>
                        <option value="Sensitization">Sensitization</option>
                        <option value="Logistics">Logistics</option>
                        <option value="Data Collection">Data Collection</option>
                      </select>
                    </div>

                    {/* Assigned Type filter */}
                    <div>
                      <select
                        value={taskAssigneeTypeFilter}
                        onChange={(e) => setTaskAssigneeTypeFilter(e.target.value)}
                        className="w-full px-2 py-1.5 border border-gray-200 rounded-xl bg-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      >
                        <option value="All">All Group Types</option>
                        <option value="LGA">LGA</option>
                        <option value="Ward">Ward</option>
                        <option value="Skill">Skill</option>
                      </select>
                    </div>
                  </div>

                  {/* Reset button if filtered */}
                  {(taskQuery || taskStatusFilter !== 'All' || taskTypeFilter !== 'All' || taskAssigneeTypeFilter !== 'All') && (
                    <button
                      type="button"
                      onClick={() => {
                        setTaskQuery('');
                        setTaskStatusFilter('All');
                        setTaskTypeFilter('All');
                        setTaskAssigneeTypeFilter('All');
                      }}
                      className="text-[11px] font-bold text-blue-600 hover:text-blue-800 text-right mt-1"
                    >
                      Reset filters
                    </button>
                  )}
                </div>

                {/* Tasks container list */}
                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                  {filteredTasks.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                      <p className="text-gray-400 text-sm font-medium">No tasks found matching current criteria.</p>
                      <p className="text-gray-400 text-xs mt-1">Try resetting the filters or add a new task.</p>
                    </div>
                  ) : (
                    filteredTasks.slice().reverse().map(t => {
                      const isCompleted = t.status === 'Completed';
                      let typeColor = 'bg-blue-50 text-blue-700 border-blue-100';
                      if (t.type === 'Sensitization') typeColor = 'bg-indigo-50 text-indigo-700 border-indigo-100';
                      if (t.type === 'Logistics') typeColor = 'bg-amber-50 text-amber-700 border-amber-100';
                      if (t.type === 'Data Collection') typeColor = 'bg-teal-50 text-teal-700 border-teal-100';

                      return (
                        <div 
                          key={t.id} 
                          className={`p-4 rounded-2xl border transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                            isCompleted 
                              ? 'bg-emerald-50/30 border-emerald-100/75' 
                              : 'bg-white border-gray-100 hover:shadow-md'
                          }`}
                        >
                          <div className="space-y-2 flex-1">
                            <div className="flex flex-wrap gap-2 items-center">
                              <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${typeColor}`}>
                                {t.type}
                              </span>
                              <span className="text-[10px] text-gray-400 font-medium">
                                📅 Due: {new Date(t.dueDate).toLocaleDateString()}
                              </span>
                              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                isCompleted 
                                  ? 'bg-emerald-100 text-emerald-800' 
                                  : 'bg-amber-100 text-amber-800'
                              }`}>
                                {t.status}
                              </span>
                            </div>
                            <h4 className={`font-bold text-sm ${isCompleted ? 'line-through text-gray-500 font-normal' : 'text-gray-900'}`}>
                              {t.title}
                            </h4>
                            <p className="text-xs text-gray-500 leading-relaxed max-w-xl">
                              {t.description}
                            </p>
                            <div className="flex items-center text-[10px] text-gray-600 gap-1.5 bg-slate-50 px-2 py-1 rounded-lg w-fit">
                              <span className="font-semibold text-slate-500">Group:</span>
                              <span className="font-mono bg-slate-200/60 px-1 py-0.2 rounded text-slate-700 text-[9px] uppercase">
                                {t.assignedToType}
                              </span>
                              <span className="text-slate-800 font-medium">{t.assignedTo}</span>
                            </div>
                          </div>

                          {/* Quick Interactive Actions */}
                          <div className="flex items-center justify-end gap-2 border-t md:border-t-0 pt-3 md:pt-0 border-gray-100">
                            {/* Complete / Uncomplete Toggle */}
                            <button
                              onClick={() => onToggleTask(t.id, t.status)}
                              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                                isCompleted
                                  ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border-emerald-200'
                                  : 'bg-white hover:bg-slate-50 text-slate-700 border-gray-200'
                              }`}
                              title={isCompleted ? "Mark Task Pending" : "Mark Task Completed"}
                            >
                              <CheckCircle2 size={14} className={isCompleted ? "text-emerald-700" : "text-gray-400"} />
                              <span>{isCompleted ? "Completed" : "Complete"}</span>
                            </button>

                            {/* Edit Button */}
                            <button
                              onClick={() => handleEditTaskClick(t)}
                              className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border border-transparent hover:border-blue-100"
                              title="Edit Task"
                            >
                              <Edit2 size={15} />
                            </button>

                            {/* Delete Button */}
                            <button
                              onClick={() => {
                                setConfirmDialog({
                                  isOpen: true,
                                  title: 'Delete Task',
                                  message: `Are you sure you want to delete this task: "${t.title}"?`,
                                  onConfirm: () => {
                                    onDeleteTask(t.id);
                                    setConfirmDialog(null);
                                    setToast({ message: 'Campaign task deleted.', type: 'success' });
                                  }
                                });
                              }}
                              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all border border-transparent hover:border-red-100"
                              title="Delete Task"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'incidents' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Field Incident Reports</h2>
              <p className="text-gray-500 mt-1">Review urgent field logistics, security, or voter issues reported by on-the-ground volunteers.</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {incidents.length === 0 ? (
                <div className="col-span-full bg-white p-12 rounded-3xl text-center border border-gray-100 shadow-sm">
                  <AlertTriangle size={48} className="mx-auto text-gray-300 mb-4" />
                  <h3 className="text-xl font-bold text-gray-900 mb-2">No Incidents Reported</h3>
                  <p className="text-gray-500">The field is clear. New reports will appear here instantly.</p>
                </div>
              ) : (
                incidents.slice().reverse().map(incident => {
                  const isResolved = !!incident.resolved;
                  return (
                    <div key={incident.id} className={`p-6 rounded-3xl shadow-sm border relative overflow-hidden transition-all bg-white ${
                      isResolved ? 'border-emerald-100 bg-emerald-50/5 opacity-85' : 'border-red-100'
                    }`}>
                      <div className={`absolute top-0 left-0 w-1.5 h-full ${isResolved ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                      
                      <div className="flex justify-between items-start mb-3 pl-2 gap-2">
                        <div className="flex items-center gap-2">
                          <span className={`inline-block px-3 py-1 text-xs font-bold rounded-full ${
                            isResolved ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'
                          }`}>
                            {incident.category}
                          </span>
                          {isResolved && (
                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded">
                              ✓ RESOLVED
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-gray-400 font-medium">
                          {new Date(incident.date).toLocaleString()}
                        </span>
                      </div>
                      
                      <p className={`leading-relaxed mb-4 pl-2 font-medium text-sm ${isResolved ? 'text-gray-500 line-through' : 'text-gray-800'}`}>
                        {incident.description}
                      </p>
                      
                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-4 pl-2">
                        <span className="bg-gray-50 text-gray-600 px-3 py-1.5 rounded-xl inline-flex items-center text-xs border border-gray-200/50">
                          📍 {incident.location}
                        </span>

                        <div className="flex items-center gap-2">
                          {/* Resolve Toggle Button */}
                          <button
                            onClick={() => onResolveIncident(incident.id, !isResolved)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                              isResolved 
                                ? 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                                : 'bg-emerald-600 text-white border-transparent hover:bg-emerald-700'
                            }`}
                          >
                            {isResolved ? 'Mark Unresolved' : 'Resolve Incident'}
                          </button>

                          {/* Delete Button */}
                          <button
                            onClick={() => {
                              setConfirmDialog({
                                isOpen: true,
                                title: 'Delete Incident',
                                message: 'Are you sure you want to delete this incident report?',
                                onConfirm: () => {
                                  onDeleteIncident(incident.id);
                                  setConfirmDialog(null);
                                  setToast({ message: 'Incident report deleted.', type: 'success' });
                                }
                              });
                            }}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all border border-transparent hover:border-red-100"
                            title="Delete Incident"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight mb-6">Campaign Settings</h2>
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                onUpdateConfig(configForm);
                setToast({ message: 'Settings saved successfully!', type: 'success' });
              }} 
              className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Candidate Name</label>
                <input 
                  required
                  type="text" 
                  value={configForm.candidateName}
                  onChange={e => setConfigForm({...configForm, candidateName: e.target.value})}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" 
                  placeholder="E.g. John Doe" 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Campaign Slogan</label>
                <input 
                  required
                  type="text" 
                  value={configForm.campaignSlogan}
                  onChange={e => setConfigForm({...configForm, campaignSlogan: e.target.value})}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" 
                  placeholder="E.g. A Better Future For All" 
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Aspirant's Welcome & Appreciation Message</label>
                <textarea 
                  required
                  rows={4}
                  value={configForm.candidateMessage || ''}
                  onChange={e => setConfigForm({...configForm, candidateMessage: e.target.value})}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none resize-none leading-relaxed text-sm" 
                  placeholder="E.g. I want to express my deepest appreciation to every single one of you..." 
                />
                <p className="text-xs text-gray-500 mt-1">This message will be shown to all volunteers as a warm welcome/appreciation note on their main dashboard.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Candidate Picture URL</label>
                <input 
                  type="url" 
                  value={configForm.candidatePicture}
                  onChange={e => setConfigForm({...configForm, candidatePicture: e.target.value})}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" 
                  placeholder="https://..." 
                />
                {configForm.candidatePicture && (
                  <div className="mt-3 w-24 h-24 rounded-full overflow-hidden border-4 border-gray-100 shadow-sm">
                    <img src={configForm.candidatePicture} alt="Candidate Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Party Logo (Emoji or URL)</label>
                <input 
                  type="text" 
                  value={configForm.partyLogo}
                  onChange={e => setConfigForm({...configForm, partyLogo: e.target.value})}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" 
                  placeholder="URL or Emoji" 
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Admin Portal Access PIN</label>
                <input 
                  required
                  type="text"
                  value={configForm.adminPin}
                  onChange={e => setConfigForm({...configForm, adminPin: e.target.value})}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none tracking-widest font-mono" 
                />
                <p className="text-xs text-gray-500 mt-2">This PIN is required for HQ personnel to access this dashboard.</p>
              </div>

              <button type="submit" className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 active:scale-95 transition-all">
                Save Settings
              </button>
            </form>
          </div>
        )}

      </main>

      {/* Custom Confirmation Dialog Modal */}
      {confirmDialog && confirmDialog.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setConfirmDialog(null)} />
          <div className="bg-white rounded-3xl p-6 shadow-2xl relative max-w-md w-full border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-lg font-bold text-gray-900 mb-2">{confirmDialog.title}</h3>
            <p className="text-sm text-gray-500 mb-6 leading-relaxed">{confirmDialog.message}</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  confirmDialog.onConfirm();
                }}
                className="px-5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors shadow-lg shadow-red-900/15"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Toast Alert notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[100] animate-in fade-in slide-in-from-bottom-5 duration-300">
          <div className="bg-slate-900 text-white rounded-2xl px-5 py-4 shadow-2xl flex items-center gap-3 border border-slate-800">
            <span className="text-emerald-400 text-base font-bold bg-emerald-500/10 w-6 h-6 rounded-full flex items-center justify-center">✓</span>
            <div>
              <p className="text-sm font-bold text-white">{toast.message}</p>
            </div>
            <button 
              onClick={() => setToast(null)}
              className="ml-3 text-slate-400 hover:text-white text-xs font-semibold hover:underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
