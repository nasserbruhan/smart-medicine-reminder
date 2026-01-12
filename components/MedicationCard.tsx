
import React from 'react';
import { Pill, Clock, AlertCircle, CheckCircle } from 'lucide-react';
import { Medication } from '../types';

interface MedicationCardProps {
  medication: Medication;
  onTake: (id: string) => void;
  onSkip: (id: string) => void;
  lastTaken?: string;
}

const MedicationCard: React.FC<MedicationCardProps> = ({ medication, onTake, onSkip, lastTaken }) => {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 mb-4 transition-all active:scale-[0.98]">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Pill size={24} />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-lg">{medication.name}</h3>
            <p className="text-sm text-slate-500 font-medium">{medication.dosage}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center text-slate-400 text-xs mb-1">
            <Clock size={14} className="mr-1" />
            <span>Next: {medication.reminderTimes[0]}</span>
          </div>
          <span className="inline-block px-2 py-1 bg-slate-100 text-slate-600 text-[10px] rounded-full font-bold uppercase tracking-wider">
            {medication.frequency}
          </span>
        </div>
      </div>

      {medication.instructions && (
        <div className="bg-amber-50 rounded-lg p-3 flex items-start space-x-2 mb-4">
          <AlertCircle size={16} className="text-amber-500 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-amber-800 leading-relaxed italic">
            "{medication.instructions}"
          </p>
        </div>
      )}

      {lastTaken && (
        <div className="text-[10px] text-slate-400 mb-4">
          Last dose recorded at {new Date(lastTaken).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      )}

      <div className="flex space-x-3">
        <button
          onClick={() => onTake(medication.id)}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl flex items-center justify-center space-x-2 transition-colors"
        >
          <CheckCircle size={18} />
          <span>Mark Taken</span>
        </button>
        <button
          onClick={() => onSkip(medication.id)}
          className="px-4 border border-slate-200 text-slate-500 font-semibold py-3 rounded-xl hover:bg-slate-50 transition-colors"
        >
          Skip
        </button>
      </div>
    </div>
  );
};

export default MedicationCard;
