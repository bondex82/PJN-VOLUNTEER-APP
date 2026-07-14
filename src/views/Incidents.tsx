import React, { useState, useRef } from 'react';
import { Incident } from '../types';
import { MapPin, Camera, AlertTriangle, Send, X, Menu } from 'lucide-react';

interface IncidentsProps {
  onSubmit: (incident: Omit<Incident, 'id' | 'date'>) => void;
  onOpenDrawer: () => void;
}

export default function Incidents({ onSubmit, onOpenDrawer }: IncidentsProps) {
  const [formData, setFormData] = useState({
    category: 'Logistics Issue',
    description: '',
    location: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const removeSelectedFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    setSubmitted(true);
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ category: 'Logistics Issue', description: '', location: '' });
    }, 3000);
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 overflow-y-auto pb-24">
      <div className="bg-red-600 px-6 py-5 shadow-sm border-b border-red-700 sticky top-0 z-10 flex items-center gap-3">
        <button 
          onClick={onOpenDrawer} 
          className="p-2 hover:bg-red-700 text-white rounded-xl transition-all active:scale-95"
          aria-label="Open menu"
        >
          <Menu size={24} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-white flex items-center leading-none">
            <AlertTriangle size={20} className="mr-2" /> Report Incident
          </h1>
          <p className="text-red-100 text-xs mt-1">Quickly escalate field issues to HQ.</p>
        </div>
      </div>

      <div className="p-6">
        {submitted ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Send size={32} />
            </div>
            <h3 className="text-xl font-bold text-emerald-800 mb-2">Report Submitted</h3>
            <p className="text-emerald-600 text-sm">Your incident report has been securely transmitted to the command center.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select 
                value={formData.category} 
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-red-500 outline-none bg-white"
              >
                <option>Logistics Issue</option>
                <option>Security Concern</option>
                <option>Campaign Disruption</option>
                <option>Voter Intimidation</option>
                <option>Misinformation</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea 
                required
                rows={4}
                value={formData.description} 
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-red-500 outline-none resize-none"
                placeholder="Describe the incident in detail..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Location (GPS Tag)</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-3.5 text-gray-400" size={20} />
                <input 
                  required
                  type="text" 
                  value={formData.location} 
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  className="w-full border border-gray-300 rounded-xl pl-12 pr-4 py-3 focus:ring-2 focus:ring-red-500 outline-none"
                  placeholder="Ward or exact address" 
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Media Attachment</label>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept="image/*,video/*"
              />
              <div 
                onClick={triggerFileSelect}
                className="border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors cursor-pointer relative"
              >
                {selectedFile ? (
                  <div className="text-center w-full">
                    <div className="bg-blue-50 text-blue-600 p-2 rounded-xl inline-flex items-center justify-center mb-2">
                      <Camera size={24} />
                    </div>
                    <p className="text-sm font-bold text-gray-800 truncate px-4">{selectedFile.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                    <button 
                      type="button" 
                      onClick={removeSelectedFile}
                      className="mt-3 inline-flex items-center px-3 py-1 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-semibold transition-colors"
                    >
                      <X size={12} className="mr-1" /> Remove File
                    </button>
                  </div>
                ) : (
                  <>
                    <Camera size={32} className="mb-2 text-gray-400" />
                    <p className="text-sm font-medium">Tap to upload photo/video</p>
                    <p className="text-xs mt-1">Optional (Max 10MB)</p>
                  </>
                )}
              </div>
            </div>

            <button type="submit" className="w-full bg-red-600 text-white font-bold py-4 rounded-xl hover:bg-red-700 active:scale-95 transition-all mt-4 flex justify-center items-center">
              <Send size={20} className="mr-2" />
              Submit Report
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
