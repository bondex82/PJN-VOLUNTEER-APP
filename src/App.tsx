import React, { useState, useEffect } from 'react';
import Auth from './views/Auth';
import Dashboard from './views/Dashboard';
import Events from './views/Events';
import Tasks from './views/Tasks';
import Incidents from './views/Incidents';
import AdminDashboard from './views/AdminDashboard';
import { User, Event, Task, Incident, Notification, CampaignConfig } from './types';
import { Home, Calendar as CalendarIcon, CheckSquare, AlertTriangle, X } from 'lucide-react';
import { db } from './firebase';
import { collection, doc, setDoc, updateDoc, onSnapshot, query, addDoc, deleteDoc } from 'firebase/firestore';

const defaultCampaignConfig: CampaignConfig = {
  candidateName: 'John Doe',
  candidatePicture: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&h=400&fit=crop',
  partyLogo: '🗳️',
  adminPin: '1234',
  campaignSlogan: 'A Better Future For All'
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [currentView, setCurrentView] = useState('dashboard');
  
  // Shared App State
  const [campaignConfig, setCampaignConfig] = useState<CampaignConfig>(defaultCampaignConfig);
  const [users, setUsers] = useState<User[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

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
      setUsers(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as User)));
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
    setUser({ ...newUser, id: docRef.id } as User);
  };

  const handleLogin = (username: string, password?: string) => {
    const existingUser = users.find(u => u.username === username && u.password === password);
    if (existingUser) {
      setUser(existingUser);
    } else {
      alert("Invalid username or password. Please try again.");
    }
  };

  const handleRSVP = async (id: string) => {
    await updateDoc(doc(db, 'events', id), { rsvp: true });
  };

  const handleCompleteTask = async (id: string) => {
    await updateDoc(doc(db, 'tasks', id), { status: 'Completed' });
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
  const handleAdminLogin = () => setIsAdmin(true);
  
  const handleLogout = () => {
    setUser(null);
    setIsAdmin(false);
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
  };
  const handleUpdateEvent = async (id: string, updatedFields: Partial<Event>) => {
    await updateDoc(doc(db, 'events', id), updatedFields);
  };
  const handleDeleteEvent = async (id: string) => {
    await deleteDoc(doc(db, 'events', id));
  };

  const handleAddTask = async (t: Omit<Task, 'id'>) => {
    await addDoc(collection(db, 'tasks'), t);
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
      <div className="min-h-screen bg-gray-900 flex justify-center items-center lg:py-8">
        <div className="w-full max-w-md bg-white min-h-screen lg:min-h-[850px] lg:rounded-[2.5rem] overflow-hidden shadow-2xl relative border-4 border-black">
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
    <div className="min-h-screen bg-gray-900 flex justify-center items-center lg:py-8">
      {/* Mobile Device Simulator Container */}
      <div className="w-full max-w-md bg-white min-h-screen lg:min-h-[850px] lg:rounded-[3rem] overflow-hidden shadow-2xl relative border-8 border-black flex flex-col">
        
        {/* Main Content Area */}
        <div className="flex-1 overflow-hidden relative">
          {currentView === 'dashboard' && (
            <Dashboard 
              user={user} 
              tasks={userTasks} 
              notifications={notifications} 
              onNavigate={setCurrentView} 
              setShowNotifications={setShowNotifications} 
              onLogout={handleLogout}
            />
          )}
          {currentView === 'events' && (
            <Events events={events} onRSVP={handleRSVP} />
          )}
          {currentView === 'tasks' && (
            <Tasks tasks={userTasks} onComplete={handleCompleteTask} />
          )}
          {currentView === 'incidents' && (
            <Incidents onSubmit={handleSubmitIncident} />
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
        <div className="bg-white border-t border-gray-200 px-6 py-4 flex justify-between items-center z-40 absolute bottom-0 w-full pb-safe">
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

      </div>
    </div>
  );
}
