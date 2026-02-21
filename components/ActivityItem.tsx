
import React from 'react';
import { Activity } from '../types';

interface ActivityItemProps {
  activity: Activity;
  onRemove: (id: string) => void;
}

export const ActivityItem: React.FC<ActivityItemProps> = ({ activity, onRemove }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
      <div className="absolute top-0 left-0 w-1.5 h-full bg-yellow-400"></div>
      
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1 pr-4">
          <h4 className="font-black text-slate-800 text-lg leading-tight mb-1">{activity.title}</h4>
          <span className="inline-block bg-slate-900 text-yellow-400 text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider">
            {activity.category}
          </span>
        </div>
        <button 
          onClick={() => onRemove(activity.id)}
          className="text-slate-300 hover:text-red-500 transition-colors p-1 bg-slate-50 rounded-lg hover:bg-red-50"
          title="Remover atividade"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
      
      <div className="text-sm text-slate-600 mb-4 line-clamp-2 italic">
        "{activity.description}"
      </div>
      
      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 border-t border-slate-100 pt-4">
        <div className="flex items-center gap-1.5 font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded-lg">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {activity.hours}h
        </div>

        <div className="flex items-center gap-1.5 font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded-lg">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          {activity.date}
        </div>
        
        {activity.fileName && (
          <div className="flex items-center gap-1 text-blue-600 font-bold truncate max-w-[120px]">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
            <span className="truncate">{activity.fileName}</span>
          </div>
        )}
      </div>
    </div>
  );
};
