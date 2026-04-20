/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import StudentModule from './components/StudentModule';
import AdminDashboard from './components/AdminDashboard';
import { Shield, GraduationCap, LayoutDashboard } from 'lucide-react';

type ViewMode = 'LOBBY' | 'STUDENT' | 'ADMIN_LOGIN' | 'ADMIN';

export default function App() {
  const [view, setView] = useState<ViewMode>('LOBBY');
  const [studentName, setStudentName] = useState('');
  
  // Admin Login State
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [adminError, setAdminError] = useState('');

  const handleStartExam = (name: string) => {
    setStudentName(name);
    setView('STUDENT');
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminUser === 'admin' && adminPass === 'fade1234') {
      setView('ADMIN');
      setAdminError('');
    } else {
      setAdminError('Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 overflow-x-hidden p-4 sm:p-6">
      {view === 'LOBBY' && (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-2rem)]">
          <div className="w-full max-w-md bg-white rounded-xl shadow-sm border border-slate-200 p-6 md:p-8 space-y-8">
            <div className="flex flex-col items-center space-y-4">
              <div className="p-3 bg-white rounded-lg shadow-blue-100 shadow-lg border border-slate-100 overflow-hidden">
                <img 
                  src="https://smkn3soppeng.sch.id/media_library/images/355dfdca525613f8b5e873ec18c6a658.png" 
                  alt="SMKN 3 Soppeng Logo" 
                  className="w-12 h-12 md:w-16 md:h-16 object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="text-center">
                <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">ProctorGate v2.0</h1>
                <p className="text-[9px] md:text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">
                  CBT Monitoring System • SMKN 3 Soppeng
                </p>
                <div className="mt-2 inline-block px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-[9px] font-bold tracking-tight">
                  Copyright 2026 @aafadea
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label htmlFor="name" className="text-[10px] md:text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">
                  Nama Lengkap Siswa
                </label>
                <input
                  id="name"
                  type="text"
                  placeholder="Masukkan nama terdaftar anda..."
                  className="flex h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent active:bg-white"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                />
              </div>

              <div className="space-y-3">
                <button
                  disabled={!studentName.trim()}
                  onClick={() => handleStartExam(studentName.trim())}
                  className="inline-flex items-center justify-center rounded-lg text-sm font-bold transition-all focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:opacity-50 bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200 shadow-md h-12 px-4 w-full space-x-2 active:scale-[0.98]"
                >
                  <GraduationCap className="w-5 h-5" />
                  <span>MULAI UJIAN</span>
                </button>

                <div className="relative py-2">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-slate-100"></span>
                  </div>
                  <div className="relative flex justify-center text-[10px] uppercase tracking-tighter">
                    <span className="bg-white px-2 text-slate-400 font-bold tracking-widest">Kontrol Admin</span>
                  </div>
                </div>

                <button
                  onClick={() => setView('ADMIN_LOGIN')}
                  className="inline-flex items-center justify-center rounded-lg text-xs md:text-sm font-bold transition-all focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 h-11 px-4 w-full space-x-2 active:scale-[0.98]"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>BUKA DASHBOARD ADMIN</span>
                </button>
              </div>
            </div>
          </div>

          <footer className="mt-8 text-[9px] md:text-[11px] text-slate-400 uppercase tracking-widest font-medium text-center">
            Connected to Node.js / Express Gateway • v1.4.2
          </footer>
        </div>
      )}

      {view === 'ADMIN_LOGIN' && (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-2rem)]">
          <div className="w-full max-w-md bg-slate-900 rounded-xl shadow-2xl border border-slate-800 p-6 md:p-8 space-y-8 text-white">
            <div className="flex flex-col items-center space-y-4">
              <div className="p-3 bg-red-600 rounded-lg shadow-red-900/50 shadow-lg">
                <LayoutDashboard className="w-6 h-6 md:w-8 md:h-8 text-white" />
              </div>
              <div className="text-center">
                <h1 className="text-xl md:text-2xl font-bold tracking-tight">Portal Admin</h1>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mt-1">
                  Akses Keamanan Diperlukan
                </p>
              </div>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Username</label>
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    className="w-full h-12 bg-slate-800 border-none rounded-lg px-4 text-sm focus:ring-2 focus:ring-red-600 outline-none"
                    value={adminUser}
                    onChange={(e) => setAdminUser(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Password</label>
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    className="w-full h-12 bg-slate-800 border-none rounded-lg px-4 text-sm focus:ring-2 focus:ring-red-600 outline-none"
                    value={adminPass}
                    onChange={(e) => setAdminPass(e.target.value)}
                  />
                </div>
                {adminError && <p className="text-red-500 text-[10px] font-bold uppercase text-center animate-pulse">{adminError}</p>}
              </div>

              <div className="flex flex-col gap-3">
                <button
                  type="submit"
                  className="h-12 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-all shadow-lg shadow-red-900/20 active:scale-[0.98]"
                >
                  OTORISASI AKSES
                </button>
                <button
                  type="button"
                  onClick={() => setView('LOBBY')}
                  className="text-[10px] font-bold text-slate-500 uppercase hover:text-slate-300 py-2"
                >
                  Batal dan Kembali
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {view === 'STUDENT' && (
        <StudentModule name={studentName} onExit={() => setView('LOBBY')} />
      )}

      {view === 'ADMIN' && (
        <AdminDashboard onExit={() => setView('LOBBY')} />
      )}
    </div>
  );
}


