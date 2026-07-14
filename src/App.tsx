import React, { useState, useEffect } from 'react';
import Auth from './views/Auth';
import Dashboard from './views/Dashboard';
import Events from './views/Events';
import Tasks from './views/Tasks';
import Incidents from './views/Incidents';
import AdminDashboard from './views/AdminDashboard';
import { User, Event, Task, Incident, Notification, CampaignConfig } from './types';
import { Home, Calendar as CalendarIcon, CheckSquare, AlertTriangle, X, Menu, Bell, Shield, LogOut } from 'lucide-react';
import { db } from './firebase';
import { collection, doc, setDoc, updateDoc, onSnapshot, query, addDoc, deleteDoc } from 'firebase/firestore';

const candidatePortrait = '/src/assets/images/candidate_portrait_1784008576612.jpg';

const defaultCampaignConfig: CampaignConfig = {
  candidateName: '',
  candidatePicture: candidatePortrait,
  partyLogo: '🗳️',
  adminPin: '1234',
  campaignSlogan: 'A Better Future For All',
  candidateMessage: 'I want to express my deepest appreciation to every single one of you. Your dedication in the wards, your door-to-door engagements, and your resilience are the true lifeblood of our campaign. Thank you for standing strong with me!'
};

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('volunteer_user');
    try {
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    return localStorage.getItem('admin_session') === 'true';
  });
  const [currentView, setCurrentView] = useState('dashboard');
  
  // Shared App State
  const [campaignConfig, setCampaignConfig] = useState<CampaignConfig>(defaultCampaignConfig);
  const [users, setUsers] = useState<User[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Load data from Firebase
  useEffect(() => {
    // Campaign Config
    const unsubConfig = onSnapshot(doc(db, 'config', 'main'), (docSnap) => {
      if (docSnap.exists()) {
        setCampaignConfig(docSnap.data() as CampaignConfig);
      } else {
        setDoc(doc(db, 'config', 'main'), defaultCampaignConfig);
      }
    });

    const unsubUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
      const loadedUsers = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as User));
      setUsers(loadedUsers);
      
      // Update local volunteer profile state in real-time from Firestore updates
      const stored = localStorage.getItem('volunteer_user');
      if (stored) {
        try {
          const currentLocal = JSON.parse(stored) as User;
          const updatedFromDb = loadedUsers.find(u => u.id === currentLocal.id || u.username === currentLocal.username);
          if (updatedFromDb) {
            setUser(updatedFromDb);
            localStorage.setItem('volunteer_user', JSON.stringify(updatedFromDb));
          }
        } catch (e) {
          console.error("Failed to parse stored user during sync:", e);
        }
      }
    });

    const unsubEvents = onSnapshot(collection(db, 'events'), (snapshot) => {
      setEvents(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Event)));
    });

    const unsubTasks = onSnapshot(collection(db, 'tasks'), (snapshot) => {
      setTasks(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Task)));
    });

    const unsubNotifications = onSnapshot(collection(db, 'notifications'), (snapshot) => {
      setNotifications(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Notification)));
    });

    const unsubIncidents = onSnapshot(collection(db, 'incidents'), (snapshot) => {
      setIncidents(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Incident)));
    });

    return () => {
      unsubConfig();
      unsubUsers();
      unsubEvents();
      unsubTasks();
      unsubNotifications();
      unsubIncidents();
    };
  }, []);

  // Sync state updates back to Firebase
  const handleUpdateConfig = async (config: CampaignConfig) => {
    setCampaignConfig(config);
    await setDoc(doc(db, 'config', 'main'), config);
  };

  const handleRegister = async (newUser: Omit<User, 'id'>) => {
    const docRef = await addDoc(collection(db, 'users'), newUser);
    const userWithId = { ...newUser, id: docRef.id } as User;
    setUser(userWithId);
    localStorage.setItem('volunteer_user', JSON.stringify(userWithId));
  };

  const handleLogin = (username: string, password?: string) => {
    const existingUser = users.find(u => u.username === username && u.password === password);
    if (existingUser) {
      setUser(existingUser);
      localStorage.setItem('volunteer_user', JSON.stringify(existingUser));
    } else {
      alert("Invalid username or password. Please try again.");
    }
  };

  const handleRSVP = async (id: string) => {
    const eventObj = events.find(e => e.id === id);
    if (eventObj) {
      await updateDoc(doc(db, 'events', id), { rsvp: !eventObj.rsvp });
    }
  };

  const handleCompleteTask = async (id: string) => {
    const taskObj = tasks.find(t => t.id === id);
    if (taskObj) {
      const nextStatus = taskObj.status === 'Completed' ? 'Pending' : 'Completed';
      await updateDoc(doc(db, 'tasks', id), { status: nextStatus });
    }
  };

  const handleSubmitIncident = async (incidentData: Omit<Incident, 'id' | 'date'>) => {
    const newIncident = {
      ...incidentData,
      date: new Date().toISOString()
    };
    await addDoc(collection(db, 'incidents'), newIncident);
  };

  const handleMarkNotificationsRead = () => {
    notifications.forEach(async (note) => {
      if (!note.read) {
        await updateDoc(doc(db, 'notifications', note.id), { read: true });
      }
    });
    setShowNotifications(false);
  };

  // Admin Handlers
  const handleAdminLogin = () => {
    setIsAdmin(true);
    localStorage.setItem('admin_session', 'true');
  };
  
  const handleLogout = () => {
    setUser(null);
    setIsAdmin(false);
    localStorage.removeItem('volunteer_user');
    localStorage.removeItem('admin_session');
  };

  const handleAddNotification = async (n: Omit<Notification, 'id'>) => {
    await addDoc(collection(db, 'notifications'), n);
  };
  const handleUpdateNotification = async (id: string, updatedFields: Partial<Notification>) => {
    await updateDoc(doc(db, 'notifications', id), updatedFields);
  };
  const handleDeleteNotification = async (id: string) => {
    await deleteDoc(doc(db, 'notifications', id));
  };

  const handleAddEvent = async (e: Omit<Event, 'id'>) => {
    await addDoc(collection(db, 'events'), e);
    await addDoc(collection(db, 'notifications'), {
      title: `New Event: ${e.title}`,
      message: `A campaign ${e.type.toLowerCase()} has been scheduled on ${e.date} at ${e.location}. RSVP now!`,
      date: new Date().toISOString(),
      read: false,
      type: 'Schedule'
    });
  };
  const handleUpdateEvent = async (id: string, updatedFields: Partial<Event>) => {
    await updateDoc(doc(db, 'events', id), updatedFields);
  };
  const handleDeleteEvent = async (id: string) => {
    await deleteDoc(doc(db, 'events', id));
  };

  const handleAddTask = async (t: Omit<Task, 'id'>) => {
    await addDoc(collection(db, 'tasks'), t);
    
    let audienceStr = '';
    if (t.assignedToType === 'All') {
      audienceStr = 'all volunteers';
    } else {
      audienceStr = `volunteers in ${t.assignedToType}: ${t.assignedTo}`;
    }

    await addDoc(collection(db, 'notifications'), {
      title: `New Task: ${t.title}`,
      message: `New task assigned to ${audienceStr}. Task type: ${t.type}. Due date: ${t.dueDate}.`,
      date: new Date().toISOString(),
      read: false,
      type: 'Message'
    });
  };

  const handleUpdateTask = async (id: string, updatedFields: Partial<Task>) => {
    await updateDoc(doc(db, 'tasks', id), updatedFields);
  };

  const handleDeleteTask = async (id: string) => {
    await deleteDoc(doc(db, 'tasks', id));
  };

  const handleToggleTaskStatus = async (id: string, currentStatus: 'Pending' | 'Completed') => {
    const nextStatus = currentStatus === 'Pending' ? 'Completed' : 'Pending';
    await updateDoc(doc(db, 'tasks', id), { status: nextStatus });
  };

  const handleResolveIncident = async (id: string, resolved: boolean) => {
    await updateDoc(doc(db, 'incidents', id), { resolved });
  };

  const handleDeleteIncident = async (id: string) => {
    await deleteDoc(doc(db, 'incidents', id));
  };

  const userTasks = tasks.filter(task => {
    if (!user) return false;
    if (task.assignedToType === 'All') return true;
    if (task.assignedToType === 'LGA' && user.lga.toLowerCase() === task.assignedTo.toLowerCase()) return true;
    if (task.assignedToType === 'Ward' && user.ward.toLowerCase() === task.assignedTo.toLowerCase()) return true;
    if (task.assignedToType === 'Skill' && user.skills.toLowerCase().includes(task.assignedTo.toLowerCase())) return true;
    return false;
  });

  if (isAdmin) {
    return (
      <AdminDashboard 
        users={users}
        events={events}
        tasks={tasks}
        notifications={notifications}
        incidents={incidents}
        campaignConfig={campaignConfig}
        onUpdateConfig={handleUpdateConfig}
        onAddNotification={handleAddNotification}
        onUpdateNotification={handleUpdateNotification}
        onDeleteNotification={handleDeleteNotification}
        onAddEvent={handleAddEvent}
        onUpdateEvent={handleUpdateEvent}
        onDeleteEvent={handleDeleteEvent}
        onAddTask={handleAddTask}
        onUpdateTask={handleUpdateTask}
        onDeleteTask={handleDeleteTask}
        onToggleTask={handleToggleTaskStatus}
        onResolveIncident={handleResolveIncident}
        onDeleteIncident={handleDeleteIncident}
        onLogout={handleLogout}
      />
    );
  }

  // If not logged in and not admin, show Auth screen
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-xl border border-gray-100">
          <Auth onRegister={handleRegister} onLogin={handleLogin} onAdminLogin={handleAdminLogin} campaignConfig={campaignConfig} />
        </div>
      </div>
    );
  }

  // Bottom Navigation config
  const navItems = [
    { id: 'dashboard', icon: Home, label: 'Home' },
    { id: 'events', icon: CalendarIcon, label: 'Events' },
    { id: 'tasks', icon: CheckSquare, label: 'Tasks' },
    { id: 'incidents', icon: AlertTriangle, label: 'Report' },
  ];

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-center">
      <div className="w-full bg-white min-h-screen overflow-hidden relative flex flex-col">
        
        {/* Main Content Area */}
        <div className="flex-1 overflow-hidden relative">
          {currentView === 'dashboard' && (
            <Dashboard 
              user={user} 
              tasks={userTasks} 
              notifications={notifications} 
              events={events}
              campaignConfig={campaignConfig}
              onNavigate={setCurrentView} 
              setShowNotifications={setShowNotifications} 
              onLogout={handleLogout}
              onOpenDrawer={() => setIsDrawerOpen(true)}
            />
          )}
          {currentView === 'events' && (
            <Events events={events} onRSVP={handleRSVP} onOpenDrawer={() => setIsDrawerOpen(true)} />
          )}
          {currentView === 'tasks' && (
            <Tasks tasks={userTasks} onComplete={handleCompleteTask} onOpenDrawer={() => setIsDrawerOpen(true)} />
          )}
          {currentView === 'incidents' && (
            <Incidents onSubmit={handleSubmitIncident} onOpenDrawer={() => setIsDrawerOpen(true)} />
          )}

          {/* Notifications Modal Overlay */}
          {showNotifications && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex flex-col justify-end">
              <div className="bg-white w-full rounded-t-3xl h-[80%] flex flex-col shadow-2xl transform transition-transform">
                <div className="flex justify-between items-center p-6 border-b border-gray-100">
                  <h2 className="text-xl font-bold">Notifications</h2>
                  <button onClick={handleMarkNotificationsRead} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200">
                    <X size={20} />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {notifications.map(note => (
                    <div key={note.id} className={`p-4 rounded-xl border ${note.read ? 'bg-white border-gray-100' : 'bg-blue-50 border-blue-100'}`}>
                      <div className="flex justify-between items-start mb-1">
                        <h4 className={`text-sm font-bold ${note.read ? 'text-gray-700' : 'text-blue-900'}`}>{note.title}</h4>
                        {!note.read && <span className="w-2 h-2 bg-blue-600 rounded-full mt-1"></span>}
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed mb-2">{note.message}</p>
                      <span className="text-[10px] text-gray-400 font-medium uppercase">{new Date(note.date).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Navigation Bar */}
        <div className="bg-white border-t border-gray-200 px-6 py-4 flex justify-around items-center z-40 fixed bottom-0 w-full pb-safe">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id)}
                className={`flex flex-col items-center justify-center space-y-1 w-16 transition-colors ${
                  isActive ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-bold tracking-wide">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Sliding Navigation Drawer Backdrop */}
        {isDrawerOpen && (
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity duration-300"
            onClick={() => setIsDrawerOpen(false)}
          />
        )}

        {/* Sliding Navigation Drawer Panel */}
        <div className={`absolute top-0 left-0 h-full w-[290px] bg-slate-900 text-white shadow-2xl z-50 flex flex-col justify-between transition-transform duration-300 ease-out transform ${
          isDrawerOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <div className="flex flex-col flex-1 overflow-y-auto">
            
            {/* Drawer Header with Campaign Branding */}
            <div className="p-6 bg-slate-800/40 border-b border-slate-800 relative">
              <button 
                onClick={() => setIsDrawerOpen(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                title="Close menu"
              >
                <X size={18} />
              </button>
              
              <div className="flex items-center gap-3 mt-2">
                {campaignConfig.candidatePicture ? (
                  <img 
                    src={campaignConfig.candidatePicture} 
                    alt={campaignConfig.candidateName} 
                    className="w-12 h-12 rounded-full object-cover border-2 border-blue-500 shadow-md"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-xl font-bold">
                    {campaignConfig.partyLogo || '🗳️'}
                  </div>
                )}
                <div>
                  <h3 className="font-bold text-sm text-slate-100">{campaignConfig.candidateName}</h3>
                  <p className="text-[10px] text-blue-400 font-semibold uppercase tracking-wider">
                    {campaignConfig.partyLogo} Campaign Team
                  </p>
                </div>
              </div>
              
              <p className="text-xs italic text-slate-400 mt-3 font-medium">
                "{campaignConfig.campaignSlogan}"
              </p>
            </div>

            {/* Active Volunteer Profile Header */}
            <div className="px-6 py-4 bg-slate-950/40 border-b border-slate-800/60">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Active Volunteer</p>
              <h4 className="font-bold text-sm text-slate-100 truncate">{user.fullName}</h4>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="inline-block px-1.5 py-0.5 bg-blue-500/10 text-blue-400 text-[9px] font-mono font-bold rounded">
                  ID: {user.digitalId}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1.5">
                📍 {user.lga} LGA • {user.ward} Ward
              </p>
            </div>

            {/* Drawer Navigation Links */}
            <div className="p-4 space-y-1">
              <p className="px-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Navigation</p>
              {[
                { id: 'dashboard', label: 'Home Portal', icon: Home, color: 'text-blue-500' },
                { id: 'events', label: 'Events & Rallies', icon: CalendarIcon, color: 'text-emerald-500' },
                { id: 'tasks', label: 'Assigned Tasks', icon: CheckSquare, color: 'text-purple-500' },
                { id: 'incidents', label: 'Report Incident', icon: AlertTriangle, color: 'text-red-500' },
              ].map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setCurrentView(item.id);
                      setIsDrawerOpen(false);
                    }}
                    className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      isActive 
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30' 
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon size={18} className={isActive ? 'text-white' : item.color} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
              
              <div className="pt-4 border-t border-slate-800/50 mt-4 space-y-1">
                <p className="px-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Actions</p>
                
                {/* Shortcut to Notifications */}
                <button
                  onClick={() => {
                    setIsDrawerOpen(false);
                    setShowNotifications(true);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all"
                >
                  <div className="flex items-center gap-3.5">
                    <Bell size={18} className="text-amber-500" />
                    <span>Notifications</span>
                  </div>
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="px-1.5 py-0.5 bg-red-500 text-white text-[9px] font-bold rounded-full font-mono">
                      {notifications.filter(n => !n.read).length}
                    </span>
                  )}
                </button>

                {/* Pin verified Admin Command dashboard */}
                <button
                  onClick={() => {
                    setIsDrawerOpen(false);
                    const pin = prompt('Enter Admin Pin to access command dashboard:');
                    if (pin === campaignConfig.adminPin) {
                      setIsAdmin(true);
                      localStorage.setItem('admin_session', 'true');
                    } else if (pin !== null) {
                      alert('Incorrect Pin');
                    }
                  }}
                  className="w-full flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all"
                >
                  <Shield size={18} className="text-indigo-400" />
                  <span>Admin command center</span>
                </button>
              </div>
            </div>

          </div>

          {/* Drawer Footer controls */}
          <div className="p-4 border-t border-slate-800 bg-slate-950/20 flex flex-col gap-3">
            <button 
              onClick={() => {
                setIsDrawerOpen(false);
                handleLogout();
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-red-600/10 hover:bg-red-600/25 text-red-400 hover:text-red-300 rounded-xl text-xs font-bold transition-all"
            >
              <LogOut size={16} />
              <span>Logout Volunteer</span>
            </button>
            <div className="text-[9px] text-slate-500 font-semibold text-center leading-normal">
              🛡️ Command Network v1.2 <br /> Secured by Firestore DB
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
