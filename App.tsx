
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Camera, Plus, Loader2, Sparkles, X, ChevronRight, Info, History as HistoryIcon, Bell, Calendar } from 'lucide-react';
import { Medication, MedicationLog, AppView, AIIdentificationResult } from './types';
import { identifyMedication } from './services/geminiService';
import MedicationCard from './components/MedicationCard';
import Navigation from './components/Navigation';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [medications, setMedications] = useState<Medication[]>([]);
  const [logs, setLogs] = useState<MedicationLog[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiResult, setAiResult] = useState<AIIdentificationResult | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // Persistence
  useEffect(() => {
    const savedMeds = localStorage.getItem('pillpulse_meds');
    const savedLogs = localStorage.getItem('pillpulse_logs');
    if (savedMeds) setMedications(JSON.parse(savedMeds));
    if (savedLogs) setLogs(JSON.parse(savedLogs));
  }, []);

  useEffect(() => {
    localStorage.setItem('pillpulse_meds', JSON.stringify(medications));
  }, [medications]);

  useEffect(() => {
    localStorage.setItem('pillpulse_logs', JSON.stringify(logs));
  }, [logs]);

  // Mock Notification System
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const currentTimeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
      
      medications.forEach(med => {
        if (med.reminderTimes.includes(currentTimeStr)) {
          setNotification(`Time to take your ${med.name}! (${med.dosage})`);
          // Clear notification after 10s
          setTimeout(() => setNotification(null), 10000);
        }
      });
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [medications]);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setCurrentView('add');

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1];
      setCapturedImage(reader.result as string);
      
      try {
        const result = await identifyMedication(base64);
        setAiResult(result);
      } catch (error) {
        console.error("AI Error:", error);
        alert("Could not identify medication. Please enter details manually.");
        setAiResult({
          name: "",
          dosage: "",
          frequency: "",
          instructions: "",
          estimatedTimesPerDay: 1
        });
      } finally {
        setIsProcessing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const saveMedication = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!aiResult) return;

    const formData = new FormData(e.currentTarget);
    const newMed: Medication = {
      id: Math.random().toString(36).substr(2, 9),
      name: formData.get('name') as string,
      dosage: formData.get('dosage') as string,
      frequency: formData.get('frequency') as string,
      instructions: formData.get('instructions') as string,
      timesPerDay: parseInt(formData.get('timesPerDay') as string),
      reminderTimes: (formData.get('times') as string).split(',').map(t => t.trim()),
      addedDate: new Date().toISOString(),
      imageUrl: capturedImage || undefined
    };

    setMedications([...medications, newMed]);
    setAiResult(null);
    setCapturedImage(null);
    setCurrentView('dashboard');
  };

  const handleLog = (medId: string, status: 'taken' | 'skipped') => {
    const med = medications.find(m => m.id === medId);
    if (!med) return;

    const newLog: MedicationLog = {
      id: Math.random().toString(36).substr(2, 9),
      medicationId: medId,
      medicationName: med.name,
      timestamp: new Date().toISOString(),
      status,
      dosage: med.dosage
    };

    setLogs([newLog, ...logs]);
    
    if (status === 'taken') {
       setNotification(`Great! You've recorded your ${med.name}.`);
       setTimeout(() => setNotification(null), 3000);
    }
  };

  const renderDashboard = () => (
    <div className="px-5 pb-24 pt-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Hello!</h1>
          <p className="text-slate-500 text-sm">You have {medications.length} active medications.</p>
        </div>
        <div className="bg-white p-2 rounded-full shadow-sm">
           <Bell className="text-slate-400" size={24} />
        </div>
      </div>

      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-6 text-white mb-8 shadow-lg shadow-blue-200">
        <div className="flex justify-between items-start mb-4">
          <Calendar size={28} className="opacity-80" />
          <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm">TODAY</span>
        </div>
        <h2 className="text-xl font-bold mb-1">Medication Overview</h2>
        <p className="text-blue-100 text-sm opacity-90">Keep track of your health journey.</p>
        <div className="mt-6 flex space-x-8">
           <div>
             <div className="text-2xl font-bold">{logs.filter(l => new Date(l.timestamp).toDateString() === new Date().toDateString() && l.status === 'taken').length}</div>
             <div className="text-[10px] uppercase font-bold tracking-wider opacity-60">Taken</div>
           </div>
           <div>
             <div className="text-2xl font-bold">{medications.length}</div>
             <div className="text-[10px] uppercase font-bold tracking-wider opacity-60">Active</div>
           </div>
        </div>
      </div>

      <div className="space-y-2 mb-6">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Ongoing Reminders</h3>
        {medications.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl py-12 px-6 text-center">
            <p className="text-slate-400 text-sm mb-4">No medications added yet.</p>
            <button 
              onClick={() => setCurrentView('add')}
              className="text-blue-600 font-bold flex items-center justify-center mx-auto space-x-2"
            >
              <Plus size={20} />
              <span>Add your first medicine</span>
            </button>
          </div>
        ) : (
          medications.map(med => (
            <MedicationCard 
              key={med.id} 
              medication={med} 
              onTake={(id) => handleLog(id, 'taken')}
              onSkip={(id) => handleLog(id, 'skipped')}
              lastTaken={logs.find(l => l.medicationId === med.id && l.status === 'taken')?.timestamp}
            />
          ))
        )}
      </div>
    </div>
  );

  const renderHistory = () => (
    <div className="px-5 pb-24 pt-6">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Intake History</h1>
      <div className="space-y-4">
        {logs.length === 0 ? (
          <p className="text-slate-500 text-center py-10">No logs recorded yet.</p>
        ) : (
          logs.map(log => (
            <div key={log.id} className="bg-white p-4 rounded-xl border border-slate-100 flex items-center justify-between shadow-sm">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-full ${log.status === 'taken' ? 'bg-green-50 text-green-500' : 'bg-red-50 text-red-500'}`}>
                  {log.status === 'taken' ? <CheckCircle size={20} /> : <X size={20} />}
                </div>
                <div>
                  <h4 className="font-bold text-slate-800">{log.medicationName}</h4>
                  <p className="text-[10px] text-slate-400 uppercase font-bold">
                    {new Date(log.timestamp).toLocaleDateString()} at {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-1 rounded-lg ${log.status === 'taken' ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'}`}>
                {log.status.toUpperCase()}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );

  const renderAddMedication = () => {
    if (isProcessing) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] px-8 text-center">
          <div className="relative mb-8">
            <div className="w-24 h-24 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
            <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-600" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Analyzing Label...</h2>
          <p className="text-slate-500 leading-relaxed">
            Our AI is reading the packaging to extract your medication details. This will only take a moment.
          </p>
        </div>
      );
    }

    if (aiResult) {
      return (
        <div className="px-5 pb-24 pt-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-slate-800">Confirm Details</h1>
            <button onClick={() => setAiResult(null)} className="p-2 bg-slate-100 rounded-full text-slate-500">
              <X size={20} />
            </button>
          </div>

          <div className="bg-blue-50 rounded-2xl p-4 mb-6 flex items-start space-x-3 border border-blue-100">
             <Info className="text-blue-500 mt-1 flex-shrink-0" size={20} />
             <p className="text-xs text-blue-800 leading-relaxed font-medium">
               We've scanned your medication. Please review the details below and adjust if necessary to ensure 100% accuracy.
             </p>
          </div>

          <form onSubmit={saveMedication} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Medicine Name</label>
              <input 
                name="name"
                defaultValue={aiResult.name}
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Dosage</label>
                <input 
                  name="dosage"
                  defaultValue={aiResult.dosage}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Times Per Day</label>
                <input 
                  name="timesPerDay"
                  type="number"
                  defaultValue={aiResult.estimatedTimesPerDay}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Frequency Description</label>
              <input 
                name="frequency"
                defaultValue={aiResult.frequency}
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Reminder Times (Comma separated)</label>
              <input 
                name="times"
                defaultValue="08:00, 20:00"
                placeholder="e.g. 08:00, 20:00"
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Instructions</label>
              <textarea 
                name="instructions"
                defaultValue={aiResult.instructions}
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 font-medium focus:ring-2 focus:ring-blue-500 outline-none min-h-[80px]"
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-blue-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all flex items-center justify-center space-x-2 active:scale-[0.98]"
            >
              <span>Schedule Reminders</span>
              <ChevronRight size={20} />
            </button>
          </form>
        </div>
      );
    }

    return (
      <div className="px-5 pb-24 pt-6 flex flex-col items-center min-h-[80vh]">
        <h1 className="text-2xl font-bold text-slate-800 mb-2 w-full">Add Medication</h1>
        <p className="text-slate-500 text-sm mb-10 w-full">Snap a photo of your pill bottle to automatically identify it.</p>
        
        <div className="w-full max-w-sm aspect-[3/4] bg-white border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center p-8 text-center relative overflow-hidden mb-10">
          <div className="p-6 bg-blue-50 rounded-full text-blue-600 mb-6 group-hover:scale-110 transition-transform">
            <Camera size={48} />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">Ready to scan?</h3>
          <p className="text-sm text-slate-400 leading-relaxed mb-8">
            Position the label clearly in view. We'll extract the dosage and schedule for you.
          </p>
          
          <input 
            type="file" 
            accept="image/*" 
            capture="environment" 
            onChange={handleImageUpload}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          
          <div className="flex items-center space-x-2 text-blue-600 font-bold bg-blue-50 px-6 py-3 rounded-xl border border-blue-100">
             <Plus size={20} />
             <span>Take Photo</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 gap-4 w-full">
           <div className="p-4 bg-white border border-slate-100 rounded-2xl flex items-center space-x-4">
              <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><Sparkles size={20} /></div>
              <div className="text-left">
                <p className="text-xs font-bold text-slate-800">AI Auto-Detect</p>
                <p className="text-[10px] text-slate-400">Identify name & dosage automatically</p>
              </div>
           </div>
        </div>
      </div>
    );
  };

  const renderSettings = () => (
    <div className="px-5 pb-24 pt-6">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Settings</h1>
      <div className="space-y-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
           <div>
             <h4 className="font-bold text-slate-800">Smart Notifications</h4>
             <p className="text-xs text-slate-400">Remind me 5 minutes before</p>
           </div>
           <div className="w-12 h-6 bg-blue-600 rounded-full relative p-1">
              <div className="w-4 h-4 bg-white rounded-full absolute right-1"></div>
           </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
           <div>
             <h4 className="font-bold text-slate-800">Family Sharing</h4>
             <p className="text-xs text-slate-400">Share logs with caregivers</p>
           </div>
           <ChevronRight size={20} className="text-slate-300" />
        </div>
        <button 
          onClick={() => {
            if(confirm("Clear all data?")) {
              setMedications([]);
              setLogs([]);
              localStorage.clear();
            }
          }}
          className="w-full text-red-500 font-bold py-4 rounded-2xl border border-red-100 bg-red-50 text-center"
        >
          Reset All Data
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen max-w-md mx-auto relative overflow-hidden bg-[#f8fafc]">
      {/* App Notification Overlay */}
      {notification && (
        <div className="fixed top-6 left-5 right-5 z-[100] animate-bounce-in">
           <div className="bg-slate-900/90 backdrop-blur-md text-white px-5 py-4 rounded-2xl shadow-2xl flex items-center justify-between">
             <div className="flex items-center space-x-3">
               <div className="p-2 bg-blue-500 rounded-xl"><Bell size={18} /></div>
               <p className="text-sm font-medium">{notification}</p>
             </div>
             <button onClick={() => setNotification(null)} className="text-white/60"><X size={16} /></button>
           </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="min-h-screen">
        {currentView === 'dashboard' && renderDashboard()}
        {currentView === 'history' && renderHistory()}
        {currentView === 'add' && renderAddMedication()}
        {currentView === 'settings' && renderSettings()}
      </main>

      <Navigation currentView={currentView} onViewChange={setCurrentView} />

      {/* CSS For Animations */}
      <style>{`
        @keyframes bounce-in {
          0% { transform: translateY(-100%) scale(0.9); opacity: 0; }
          70% { transform: translateY(10%) scale(1.02); opacity: 1; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }
        .animate-bounce-in {
          animation: bounce-in 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
      `}</style>
    </div>
  );
};

export default App;

// Helper component for Icons
const CheckCircle = ({ size, className }: { size: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);
