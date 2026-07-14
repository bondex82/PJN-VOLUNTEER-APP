import React from 'react';
import { User, Notification, Task, Event, CampaignConfig } from '../types';
import { Bell, ChevronRight, CheckCircle2, Clock, Calendar, BarChart3, Megaphone, LogOut, Menu, Heart } from 'lucide-react';

interface DashboardProps {
  user: User;
  tasks: Task[];
  notifications: Notification[];
  events: Event[];
  campaignConfig: CampaignConfig;
  onNavigate: (view: string) => void;
  setShowNotifications: (show: boolean) => void;
  onLogout: () => void;
  onOpenDrawer: () => void;
}

export default function Dashboard({ user, tasks, notifications, events, campaignConfig, onNavigate, setShowNotifications, onLogout, onOpenDrawer }: DashboardProps) {
  const pendingTasks = tasks.filter(t => t.status === 'Pending').length;
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="flex flex-col h-full bg-gray-50 overflow-y-auto pb-24">
      {/* Header section */}
      <div className="bg-blue-700 px-6 pt-10 pb-8 text-white rounded-b-3xl shadow-sm relative">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <button 
              onClick={onOpenDrawer} 
              className="p-2 bg-blue-600/50 hover:bg-blue-600 rounded-xl transition-all active:scale-95"
              aria-label="Open menu"
            >
              <Menu size={24} />
            </button>
            <div>
              <h2 className="text-blue-200 text-sm font-medium tracking-wide uppercase">Volunteer Portal</h2>
              <h1 className="text-2xl font-bold mt-1">Hello, {user.fullName.split(' ')[0]}</h1>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={onLogout} className="relative p-2 bg-blue-600/50 rounded-full hover:bg-blue-600 transition-colors" title="Log out">
              <LogOut size={20} />
            </button>
            <button onClick={() => setShowNotifications(true)} className="relative p-2 bg-blue-600/50 rounded-full hover:bg-blue-600 transition-colors" title="Notifications">
              <Bell size={20} />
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
        
        {/* Aspirant's Welcome & Appreciation Note */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50/70 rounded-2xl p-5 shadow-sm border border-blue-100/50 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-100/30 rounded-full blur-2xl -mr-6 -mt-6"></div>
          
          <div className="flex gap-4 items-start relative z-10">
            <div className="relative shrink-0">
              <img 
                src={campaignConfig.candidatePicture} 
                alt={campaignConfig.candidateName}
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-full object-cover border-2 border-blue-600 shadow-sm"
              />
              <span className="absolute -bottom-1 -right-1 bg-blue-600 text-white p-1 rounded-full text-[10px] w-5 h-5 flex items-center justify-center shadow-md">
                <Heart size={10} fill="currentColor" />
              </span>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="text-[10px] bg-blue-600/10 text-blue-700 uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-full">
                  Aspirant's Message
                </span>
                <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
                  Appreciation
                </span>
              </div>
              <h3 className="font-extrabold text-gray-900 text-base">
                {campaignConfig.candidateName}
              </h3>
              <p className="text-[11px] text-gray-500 font-medium italic -mt-0.5 mb-2.5">
                "{campaignConfig.campaignSlogan}"
              </p>
            </div>
          </div>
          
          <div className="mt-4 bg-white/90 backdrop-blur-sm rounded-xl p-3.5 border border-blue-50/50 relative z-10 shadow-sm">
            <p className="text-gray-700 text-xs leading-relaxed font-medium whitespace-pre-line">
              {campaignConfig.candidateMessage || "I want to express my deepest appreciation to every single one of you. Your dedication in the wards, your door-to-door engagements, and your resilience are the true lifeblood of our campaign. Thank you for standing strong with me!"}
            </p>
            <div className="mt-2 text-right">
              <span className="text-[10px] font-bold text-blue-700 uppercase tracking-widest">— {campaignConfig.candidateName}</span>
            </div>
          </div>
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
            <h4 className="text-2xl font-bold text-gray-900">{events.length}</h4>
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
