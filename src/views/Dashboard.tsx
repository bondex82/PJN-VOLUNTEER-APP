import React from 'react';
import { User, Notification, Task } from '../types';
import { Bell, ChevronRight, CheckCircle2, Clock, Calendar, BarChart3, Megaphone, LogOut } from 'lucide-react';

interface DashboardProps {
  user: User;
  tasks: Task[];
  notifications: Notification[];
  onNavigate: (view: string) => void;
  setShowNotifications: (show: boolean) => void;
  onLogout: () => void;
}

export default function Dashboard({ user, tasks, notifications, onNavigate, setShowNotifications, onLogout }: DashboardProps) {
  const pendingTasks = tasks.filter(t => t.status === 'Pending').length;
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="flex flex-col h-full bg-gray-50 overflow-y-auto pb-24">
      {/* Header section */}
      <div className="bg-blue-700 px-6 pt-10 pb-8 text-white rounded-b-3xl shadow-sm relative">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-blue-200 text-sm font-medium tracking-wide uppercase">Volunteer Portal</h2>
            <h1 className="text-2xl font-bold mt-1">Hello, {user.fullName.split(' ')[0]}</h1>
          </div>
          <div className="flex gap-2">
            <button onClick={onLogout} className="relative p-2 bg-blue-600/50 rounded-full hover:bg-blue-600 transition-colors">
              <LogOut size={24} />
            </button>
            <button onClick={() => setShowNotifications(true)} className="relative p-2 bg-blue-600/50 rounded-full hover:bg-blue-600 transition-colors">
              <Bell size={24} />
              {unreadCount > 0 && (
                <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-red-500 border-2 border-blue-700 rounded-full"></span>
              )}
            </button>
          </div>
        </div>
        
        {/* ID Card */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-blue-100 text-xs uppercase tracking-wider mb-1">Digital ID</p>
              <p className="text-xl font-mono font-bold tracking-widest">{user.digitalId}</p>
            </div>
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <CheckCircle2 size={24} className="text-blue-100" />
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 -mt-4 relative z-10 space-y-6">
        
        {/* Announcements */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-amber-100 text-amber-600 p-2 rounded-lg">
              <Megaphone size={20} />
            </div>
            <h3 className="font-bold text-gray-900">Daily Briefing</h3>
          </div>
          <p className="text-gray-600 text-sm leading-relaxed">
            Welcome to the final phase of our campaign! We need all hands on deck for this weekend's massive mobilization drive across all wards.
          </p>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div 
            onClick={() => onNavigate('tasks')}
            className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-3">
              <CheckCircle2 size={24} />
            </div>
            <h4 className="text-2xl font-bold text-gray-900">{pendingTasks}</h4>
            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mt-1">Pending Tasks</p>
          </div>
          <div 
            onClick={() => onNavigate('events')}
            className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-3">
              <Calendar size={24} />
            </div>
            <h4 className="text-2xl font-bold text-gray-900">2</h4>
            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mt-1">Upcoming Events</p>
          </div>
        </div>

        {/* Next Task Preview */}
        <div>
          <div className="flex justify-between items-end mb-3">
            <h3 className="font-bold text-gray-900">Up Next</h3>
            <button onClick={() => onNavigate('tasks')} className="text-sm text-blue-600 font-medium">View All</button>
          </div>
          {tasks.filter(t => t.status === 'Pending').slice(0, 1).map(task => (
            <div key={task.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="bg-orange-50 text-orange-600 p-3 rounded-xl">
                  <Clock size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-sm">{task.title}</h4>
                  <p className="text-xs text-gray-500 mt-1">{new Date(task.dueDate).toLocaleDateString()}</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-gray-400" />
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
