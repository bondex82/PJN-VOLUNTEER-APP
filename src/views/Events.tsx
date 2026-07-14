import React from 'react';
import { Event } from '../types';
import { Calendar, MapPin, Clock, Users, Menu, CheckCircle2 } from 'lucide-react';

interface EventsProps {
  events: Event[];
  onRSVP: (id: string) => void;
  onOpenDrawer: () => void;
}

export default function Events({ events, onRSVP, onOpenDrawer }: EventsProps) {
  return (
    <div className="flex flex-col h-full bg-gray-50 overflow-y-auto pb-24">
      <div className="bg-white px-6 py-5 shadow-sm border-b border-gray-100 sticky top-0 z-10 flex items-center gap-3">
        <button 
          onClick={onOpenDrawer} 
          className="p-2 hover:bg-gray-100 text-gray-600 rounded-xl transition-all active:scale-95"
          aria-label="Open menu"
        >
          <Menu size={24} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900 leading-none">Events & Rallies</h1>
          <p className="text-gray-500 text-xs mt-1">Discover and RSVP to activities.</p>
        </div>
      </div>

      <div className="p-6 space-y-4">
        {events.map((event) => (
          <div key={event.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 relative overflow-hidden">
            <div className={`absolute top-0 left-0 w-1 h-full ${event.rsvp ? 'bg-emerald-500' : 'bg-blue-500'}`}></div>
            
            <div className="flex justify-between items-start mb-3">
              <div className="inline-block px-3 py-1 bg-gray-100 text-gray-700 text-xs font-semibold rounded-full">
                {event.type}
              </div>
              {event.rsvp && (
                <span className="flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
                  <CheckCircle2 size={12} className="mr-1" /> Attending
                </span>
              )}
            </div>

            <h3 className="text-lg font-bold text-gray-900 leading-tight mb-4">{event.title}</h3>
            
            <div className="space-y-2 mb-6">
              <div className="flex items-center text-sm text-gray-600">
                <Calendar size={16} className="mr-3 text-gray-400" />
                {new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Clock size={16} className="mr-3 text-gray-400" />
                {new Date(event.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <MapPin size={16} className="mr-3 text-gray-400" />
                {event.location}
              </div>
            </div>

            {!event.rsvp ? (
              <button 
                onClick={() => onRSVP(event.id)}
                className="w-full py-3 bg-blue-50 text-blue-700 font-bold rounded-xl hover:bg-blue-100 transition-colors active:scale-[0.98]"
              >
                RSVP Now
              </button>
            ) : (
              <button 
                onClick={() => onRSVP(event.id)}
                className="w-full py-3 bg-emerald-50 text-emerald-700 font-bold rounded-xl hover:bg-red-50 hover:text-red-700 border border-emerald-100 hover:border-red-100 transition-colors active:scale-[0.98] group"
              >
                <span className="group-hover:hidden">Confirmed</span>
                <span className="hidden group-hover:inline">Cancel RSVP</span>
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
