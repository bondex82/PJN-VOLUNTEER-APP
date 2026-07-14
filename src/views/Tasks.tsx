import React from 'react';
import { Task } from '../types';
import { CheckSquare, Clock, FileText, CheckCircle2, Menu } from 'lucide-react';

interface TasksProps {
  tasks: Task[];
  onComplete: (id: string) => void;
  onOpenDrawer: () => void;
}

export default function Tasks({ tasks, onComplete, onOpenDrawer }: TasksProps) {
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
          <h1 className="text-xl font-bold text-gray-900 leading-none">Assigned Tasks</h1>
          <p className="text-gray-500 text-xs mt-1">Manage your campaign duties.</p>
        </div>
      </div>

      <div className="p-6 space-y-4">
        {tasks.map((task) => (
          <div key={task.id} className={`bg-white rounded-2xl p-5 shadow-sm border ${task.status === 'Completed' ? 'border-emerald-100 opacity-75' : 'border-gray-100'}`}>
            <div className="flex justify-between items-start mb-3">
              <div className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${
                task.type === 'Flyer Distribution' ? 'bg-purple-100 text-purple-700' :
                task.type === 'Data Collection' ? 'bg-amber-100 text-amber-700' :
                'bg-blue-100 text-blue-700'
              }`}>
                {task.type}
              </div>
              <div className={`flex items-center text-xs font-bold ${task.status === 'Completed' ? 'text-emerald-600' : 'text-orange-500'}`}>
                {task.status === 'Completed' ? <CheckCircle2 size={16} className="mr-1" /> : <Clock size={16} className="mr-1" />}
                {task.status}
              </div>
            </div>

            <h3 className="text-lg font-bold text-gray-900 mb-2">{task.title}</h3>
            <p className="text-sm text-gray-600 mb-4 leading-relaxed">{task.description}</p>
            
            <div className="flex items-center justify-between border-t border-gray-100 pt-4">
              <div className="flex items-center text-xs text-gray-500 font-medium">
                <Clock size={14} className="mr-1.5" />
                Due: {new Date(task.dueDate).toLocaleDateString()}
              </div>
              
              {task.status !== 'Completed' ? (
                <button 
                  onClick={() => onComplete(task.id)}
                  className="flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors active:scale-[0.98]"
                >
                  <CheckSquare size={16} className="mr-2" />
                  Mark Done
                </button>
              ) : (
                <button 
                  onClick={() => onComplete(task.id)}
                  className="flex items-center px-4 py-2 bg-emerald-50 text-emerald-700 text-sm font-semibold rounded-lg hover:bg-red-50 hover:text-red-700 border border-emerald-100 hover:border-red-100 transition-colors active:scale-[0.98] group"
                >
                  <CheckSquare size={16} className="mr-2" />
                  <span className="group-hover:hidden">Completed</span>
                  <span className="hidden group-hover:inline">Reopen Task</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
