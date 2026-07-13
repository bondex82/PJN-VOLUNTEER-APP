import React, { useState } from 'react';
import { User, CampaignConfig } from '../types';
import { Lock, User as UserIcon, ArrowRight } from 'lucide-react';

interface AuthProps {
  onRegister: (user: Omit<User, 'id'>) => void;
  onLogin: (username: string, password?: string) => void;
  onAdminLogin: () => void;
  campaignConfig: CampaignConfig;
}

export default function Auth({ onRegister, onLogin, onAdminLogin, campaignConfig }: AuthProps) {
  const [isLogin, setIsLogin] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  
  // Login Form
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Admin Form
  const [adminPin, setAdminPin] = useState('');

  // Register Form
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    username: '',
    password: '',
    lga: '',
    ward: '',
    occupation: '',
    skills: 'Public Speaking',
    interests: '',
    availability: 'Weekends',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: Omit<User, 'id'> = {
      ...formData,
      digitalId: `VOL-${Math.floor(100000 + Math.random() * 900000)}`,
    };
    onRegister(newUser);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(loginUsername, loginPassword);
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPin === campaignConfig.adminPin) {
      onAdminLogin();
    } else {
      alert("Invalid Admin PIN");
    }
  };

  if (isAdminMode) {
    return (
      <div className="flex flex-col h-full bg-slate-900 text-white overflow-y-auto justify-center px-6 py-12">
        <div className="max-w-sm w-full mx-auto text-center space-y-6">
          <h2 className="text-2xl font-bold tracking-tight">HQ Command Center</h2>
          <p className="text-slate-400 text-sm">Enter the authorized personnel PIN to access the dashboard.</p>
          
          <form onSubmit={handleAdminSubmit} className="space-y-4">
            <div>
              <input 
                required 
                type="password" 
                value={adminPin} 
                onChange={(e) => setAdminPin(e.target.value)} 
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none text-center tracking-widest text-xl" 
                placeholder="PIN" 
              />
            </div>
            <button type="submit" className="w-full bg-blue-600 font-bold py-3 rounded-xl shadow-md hover:bg-blue-700 active:scale-95 transition-all">
              Authenticate
            </button>
          </form>

          <button 
            type="button" 
            onClick={() => setIsAdminMode(false)}
            className="text-sm font-medium text-slate-500 hover:text-slate-300 transition-colors"
          >
            &larr; Return to Volunteer Portal
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-50 overflow-y-auto">
      <div className="bg-blue-700 pt-10 pb-6 px-6 text-center text-white shadow-sm shrink-0 relative overflow-hidden">
        {/* Background elements */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-600 rounded-full opacity-50 blur-2xl"></div>
        <div className="absolute top-10 -left-10 w-32 h-32 bg-blue-500 rounded-full opacity-50 blur-2xl"></div>
        
        <div className="relative z-10 flex flex-col items-center">
          {campaignConfig.candidatePicture && (
            <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-blue-400 shadow-lg mb-3">
              <img src={campaignConfig.candidatePicture} alt={campaignConfig.candidateName} className="w-full h-full object-cover" />
            </div>
          )}
          <h1 className="text-2xl font-bold tracking-tight flex items-center justify-center gap-2">
            {campaignConfig.partyLogo && <span>{
              campaignConfig.partyLogo.startsWith('http') 
                ? <img src={campaignConfig.partyLogo} className="w-6 h-6 object-contain inline-block" alt="Logo" />
                : campaignConfig.partyLogo
            }</span>}
            {campaignConfig.candidateName} 2027
          </h1>
          <p className="text-blue-100 text-sm mt-1">{campaignConfig.campaignSlogan}</p>
        </div>
        
        {/* Tabs */}
        <div className="flex mt-6 bg-blue-800/50 p-1 rounded-xl relative z-10">
          <button 
            onClick={() => setIsLogin(false)}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${!isLogin ? 'bg-white text-blue-700 shadow-sm' : 'text-blue-100 hover:text-white'}`}
          >
            Register
          </button>
          <button 
            onClick={() => setIsLogin(true)}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${isLogin ? 'bg-white text-blue-700 shadow-sm' : 'text-blue-100 hover:text-white'}`}
          >
            Sign In
          </button>
        </div>
      </div>

      <div className="flex-1 px-6 py-6 pb-24">
        {isLogin ? (
          <form onSubmit={handleLoginSubmit} className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
              <div className="relative">
                <UserIcon className="absolute left-4 top-3.5 text-gray-400" size={20} />
                <input required type="text" value={loginUsername} onChange={(e) => setLoginUsername(e.target.value)} className="w-full border border-gray-300 rounded-xl pl-11 pr-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none transition-shadow" placeholder="Your username" />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 text-gray-400" size={20} />
                <input required type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} className="w-full border border-gray-300 rounded-xl pl-11 pr-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none transition-shadow" placeholder="••••••••" />
              </div>
            </div>

            <button type="submit" className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl shadow-md hover:bg-blue-700 active:scale-95 transition-all mt-4 flex justify-center items-center">
              Sign In <ArrowRight size={20} className="ml-2" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="space-y-5 animate-in fade-in slide-in-from-left-4 duration-300">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input required type="text" name="fullName" value={formData.fullName} onChange={handleChange} className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="e.g. Jane Doe" />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input required type="tel" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Phone" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                <input required type="text" name="username" value={formData.username} onChange={handleChange} className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Username" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input required type="password" name="password" value={formData.password} onChange={handleChange} className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Create a password" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">LGA</label>
                <input required type="text" name="lga" value={formData.lga} onChange={handleChange} className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Local Govt" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ward</label>
                <input required type="text" name="ward" value={formData.ward} onChange={handleChange} className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Ward" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Occupation</label>
              <input type="text" name="occupation" value={formData.occupation} onChange={handleChange} className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Current profession" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Key Skills & Interests</label>
              <select name="skills" value={formData.skills} onChange={handleChange} className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                <option>Public Speaking</option>
                <option>Data Entry & Tech</option>
                <option>Logistics & Transport</option>
                <option>Event Management</option>
                <option>Social Media</option>
                <option>Security & Crowd Control</option>
                <option>Community Mobilization</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Availability</label>
              <select name="availability" value={formData.availability} onChange={handleChange} className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                <option>Weekends Only</option>
                <option>Weekdays</option>
                <option>Evenings</option>
                <option>Anytime</option>
              </select>
            </div>

            <button type="submit" className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl shadow-md hover:bg-blue-700 active:scale-95 transition-all mt-4">
              Complete Registration
            </button>
          </form>
        )}

        <div className="mt-8 text-center border-t border-gray-200 pt-6">
          <button 
            type="button" 
            onClick={() => setIsAdminMode(true)}
            className="text-sm font-bold text-gray-500 hover:text-blue-600 transition-colors bg-gray-100 px-6 py-3 rounded-xl w-full"
          >
            HQ Authorized Personnel Login
          </button>
        </div>
      </div>
    </div>
  );
}
