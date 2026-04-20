import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { LayoutDashboard, Users, Activity, Bell, LogOut, Search, Clock, ShieldAlert, Info, AlertTriangle } from 'lucide-react';
import { Student, ActivityLog } from '../types';

interface AdminDashboardProps {
  onExit: () => void;
}

export default function AdminDashboard({ onExit }: AdminDashboardProps) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const newSocket = io();
    setSocket(newSocket);

    newSocket.on('connect', () => {
      newSocket.emit('admin:init');
    });

    newSocket.on('admin:data', (data: { students: Student[], logs: ActivityLog[] }) => {
      setStudents(data.students);
      setLogs(data.logs);
    });

    newSocket.on('student:update', (updatedStudents: Student[]) => {
      setStudents(updatedStudents);
    });

    newSocket.on('new:log', (log: ActivityLog) => {
      setLogs(prev => [...prev, log].slice(-100));
      
      if (document.hidden && log.type !== 'INFO') {
        new Notification('Alert Proctoring', { body: `${log.studentName}: ${log.message}` });
      }
    });

    if ("Notification" in window && Notification.permission !== "denied") {
      Notification.requestPermission();
    }

    return () => {
      newSocket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const getLogColor = (type: string) => {
    switch (type) {
      case 'DANGER': return 'text-red-400 border-l-2 border-red-500 pl-2 bg-red-500/10 py-1';
      case 'WARNING': return 'text-orange-400';
      case 'INFO': return 'text-emerald-400';
      default: return 'text-white';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-3 md:p-6 overflow-x-hidden">
      {/* Header Section */}
      <header className="flex flex-col md:flex-row items-start md:items-center justify-between mb-4 md:mb-8 bg-white p-4 rounded-xl shadow-sm border border-slate-200 gap-4">
        <div className="flex items-center gap-3 md:gap-4">
          <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-100 shrink-0">
            <LayoutDashboard className="w-5 h-5 md:w-6 md:h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg md:text-xl font-bold tracking-tight">ProctorGate v2.0</h1>
            <p className="text-[9px] md:text-[10px] text-slate-500 uppercase tracking-widest font-bold">
              Monitoring System • SMKN 3 Soppeng
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between w-full md:w-auto gap-4 md:gap-6 border-t md:border-t-0 pt-3 md:pt-0">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs md:text-sm font-medium text-slate-600">Server: Online</span>
          </div>
          <div className="hidden md:block h-8 w-px bg-slate-200"></div>
          <button 
            onClick={onExit}
            className="px-3 py-1.5 md:px-4 md:py-2 bg-red-50 text-red-600 rounded-lg text-[10px] md:text-sm font-bold border border-red-100 hover:bg-red-100 transition-colors uppercase tracking-tight"
          >
            AKHIRI SESI
          </button>
        </div>
      </header>

      {/* Main Layout Grid - Single column on mobile, 12 on desktop */}
      <div className="flex flex-col lg:grid lg:grid-cols-12 gap-4 md:gap-6 lg:h-[calc(100vh-10rem)]">
        
        {/* Left Side: Stats and Feed */}
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-4 md:gap-6 overflow-hidden">
          {/* Stats Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-6">
            <div className="bg-white p-4 md:p-5 rounded-xl border border-slate-200 shadow-sm">
              <p className="text-[10px] md:text-sm text-slate-500 font-medium uppercase tracking-wider">Siswa</p>
              <p className="text-2xl md:text-3xl font-bold">{students.length} <span className="text-slate-300 font-normal text-lg">/ 500</span></p>
              <div className="mt-2 w-full bg-slate-100 h-1.5 rounded-full">
                <div 
                  className="bg-blue-600 h-1.5 rounded-full transition-all duration-500" 
                  style={{ width: `${(students.length / 500) * 100}%` }}
                ></div>
              </div>
            </div>
            <div className="bg-white p-4 md:p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <p className="text-[10px] md:text-sm text-slate-500 font-medium uppercase tracking-wider">Peringatan Aktif</p>
                <p className="text-2xl md:text-3xl font-bold text-orange-600">
                  {logs.filter(l => l.type !== 'INFO').length}
                </p>
              </div>
              <p className="text-[9px] text-orange-500 mt-1 font-bold uppercase tracking-widest">Perlu Perhatian</p>
            </div>
            <div className="bg-white p-4 md:p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <p className="text-[10px] md:text-sm text-slate-500 font-medium uppercase tracking-wider">Jaringan</p>
                <p className="text-2xl md:text-3xl font-bold">Stabil</p>
              </div>
              <p className="text-[9px] text-emerald-500 mt-1 font-bold uppercase tracking-widest">Sinkronisasi Aktif</p>
            </div>
          </div>

          {/* Student Grid Container */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden min-h-[300px] lg:flex-1">
            <div className="px-4 py-3 md:px-6 md:py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h2 className="font-bold text-slate-800 tracking-tight text-sm md:text-base">Pantauan Langsung</h2>
              <div className="flex gap-2 text-[8px] md:text-[10px] font-bold uppercase tracking-wider">
                <span className="px-1.5 py-0.5 md:px-2 md:py-1 bg-blue-100 text-blue-600 rounded">Live</span>
              </div>
            </div>
            
            <div className="p-4 md:p-6 grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4 overflow-y-auto scrollbar-custom max-h-[400px] lg:max-h-full">
              {students.length === 0 ? (
                <div className="col-span-full flex flex-col items-center justify-center py-16 text-slate-400 space-y-2 opacity-50">
                  <Activity className="w-10 h-10 md:w-12 md:h-12" />
                  <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest">Menunggu koneksi...</p>
                </div>
              ) : (
                students.map(s => {
                  const hasDanger = logs.some(l => l.studentId === s.id && l.type === 'DANGER');
                  const hasWarning = logs.some(l => l.studentId === s.id && l.type === 'WARNING');
                  const statusColor = hasDanger ? 'border-red-500' : hasWarning ? 'border-orange-400' : 'border-emerald-500';
                  
                  return (
                    <div key={s.id} className={`relative group rounded-lg overflow-hidden border-2 transition-all ${statusColor} shadow-sm`}>
                      <div className="aspect-video bg-slate-900 flex items-center justify-center text-slate-700">
                        <Activity className={`w-5 h-5 md:w-6 md:h-6 ${hasDanger ? 'text-red-500/50' : 'text-emerald-500/20'}`} />
                        <span className="absolute text-[7px] md:text-[8px] uppercase font-bold tracking-tighter bottom-1 md:bottom-2 opacity-30 text-white truncate px-1 w-full text-center">Streaming Aktif</span>
                      </div>
                      <div className={`absolute top-1.5 right-1.5 w-1.5 h-1.5 md:w-2 md:h-2 rounded-full shadow-lg ${statusColor.replace('border', 'bg')}`}></div>
                      <div className="p-1.5 md:p-2 bg-white text-[9px] md:text-[10px]">
                        <p className="font-bold truncate text-slate-800">{s.name}</p>
                        <p className="text-slate-400 uppercase tracking-tighter truncate">ID: {s.id.substring(0, 8)}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Log Sidebar */}
        <div className="lg:col-span-4 xl:col-span-3 min-h-[400px] lg:h-full">
          <div className="bg-slate-900 rounded-xl shadow-xl h-full flex flex-col overflow-hidden">
            <div className="p-3 md:p-4 border-b border-slate-800 flex justify-between items-center">
              <h3 className="text-[10px] md:text-xs font-bold text-white uppercase tracking-wider">Log Keamanan</h3>
              <div className="flex h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse"></div>
            </div>
            <div 
              ref={scrollRef}
              className="flex-1 p-3 md:p-4 font-mono text-[9px] md:text-[10px] space-y-2 md:space-y-3 overflow-y-auto scrollbar-custom max-h-[500px] lg:max-h-full"
            >
              <div className="text-emerald-400">
                <span className="opacity-40 text-white">[{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}]</span> SISTEM: Pantauan Siap
              </div>
              {logs.map(log => (
                <div key={log.id} className={`${getLogColor(log.type)} leading-relaxed`}>
                  <span className="opacity-40 text-white font-mono shrink-0">
                    [{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}]
                  </span>{' '}
                  <span className="font-bold">{log.studentName}:</span> {log.message}
                </div>
              ))}
              <div className="text-white opacity-10 italic">
                Menunggu urutan...
              </div>
            </div>
            <div className="p-3 bg-slate-800/50">
              <div className="flex justify-between items-center opacity-60">
                <span className="text-[8px] md:text-[9px] text-slate-400 uppercase font-bold tracking-widest">Beban Jaringan</span>
                <span className="text-[10px] text-white font-mono">24.8 pps</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Info - Hidden on very small screens or made compact */}
      <footer className="mt-8 mb-4 md:fixed md:bottom-6 md:left-6 md:right-6 flex flex-col sm:flex-row items-center justify-between text-[9px] md:text-[11px] text-slate-400 font-medium gap-2 text-center md:text-left">
        <div className="uppercase tracking-widest">PROCTORGATE v2.0 • SMKN 3 SOPPENG</div>
        <div className="flex gap-3 md:gap-4 uppercase tracking-wider">
          <a href="#" className="hover:text-blue-600 transition-colors">Incident Logs</a>
          <div className="hidden sm:block w-px h-3 bg-slate-200"></div>
          <a href="#" className="hover:text-blue-600 transition-colors">Export DB</a>
        </div>
      </footer>
    </div>
  );
}
