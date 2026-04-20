import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { AlertTriangle, Maximize, ShieldAlert, LogOut, ExternalLink, ShieldCheck, Info } from 'lucide-react';

interface StudentModuleProps {
  name: string;
  onExit: () => void;
}

export default function StudentModule({ name, onExit }: StudentModuleProps) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [warningCount, setWarningCount] = useState(0);
  const [examStarted, setExamStarted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Redirect on 10 warnings
  useEffect(() => {
    if (warningCount >= 10) {
      logAlert('DANGER', 'OTOMATIS DIKELUARKAN: Batas pelanggaran tercapai (10 kali)');
      setTimeout(() => {
        window.location.href = 'https://lms-smkn3soppeng.com/admin.php';
      }, 1500);
    }
  }, [warningCount]);

  // Camera Management
  useEffect(() => {
    if (examStarted && !cameraStream) {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
        .then(stream => {
          setCameraStream(stream);
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch(err => {
          console.error("Camera access failed:", err);
          logAlert('WARNING', 'Gagal mengakses Kamera Depan (Harap izinkan)');
        });
    }

    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [examStarted]);

  // Initialize Socket
  useEffect(() => {
    const newSocket = io();
    setSocket(newSocket);
    
    newSocket.on('connect', () => {
      newSocket.emit('student:join', name);
    });

    newSocket.on('student:error', (data: { message: string }) => {
      setErrorMessage(data.message);
      setExamStarted(false);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [name]);

  // Fullscreen Detection
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isFull = !!document.fullscreenElement;
      setIsFullscreen(isFull);
      
      if (examStarted && !isFull) {
        logAlert('DANGER', 'Keluar dari mode Layar Penuh');
        setWarningCount(prev => prev + 1);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [examStarted]);

  // Visibility & Focus Detection
  useEffect(() => {
    if (!examStarted) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        logAlert('DANGER', 'Berpindah Tab / Menutup Jendela Browser');
        setWarningCount(prev => prev + 1);
      }
    };

    const handleBlur = () => {
      // Small timeout to prevent false positives when clicking inside iframe on some mobile browsers
      setTimeout(() => {
        if (!document.hasFocus()) {
          logAlert('WARNING', 'Kehilangan Fokus (Mengecilkan browser / klik di luar)');
          setWarningCount(prev => prev + 1);
        }
      }, 100);
    };

    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    
    return () => {
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
    };
  }, [examStarted]);

  // Input Blocking
  useEffect(() => {
    if (!examStarted) return;

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      logAlert('INFO', 'Mencoba Klik Kanan');
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const isCtrl = e.ctrlKey || e.metaKey;
      
      if (isCtrl && (e.key === 'c' || e.key === 'v' || e.key === 'u' || e.key === 's')) {
        e.preventDefault();
        logAlert('WARNING', `Mencoba shortcut keyboard: ${e.key.toUpperCase()}`);
      }

      if (e.key === 'F12' || e.key === 'PrintScreen') {
        e.preventDefault();
        logAlert('DANGER', `Mencoba menggunakan: ${e.key}`);
      }

      if (e.key === 'PrintScreen') {
        logAlert('DANGER', 'Deteksi Penggunaan PrintScreen / Screenshot');
      }
    };

    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [examStarted]);

  const logAlert = (type: string, message: string) => {
    socket?.emit('student:alert', { type, message });
  };

  const startExam = async () => {
    if (errorMessage) return;
    try {
      if (containerRef.current) {
        if (containerRef.current.requestFullscreen) {
          await containerRef.current.requestFullscreen();
        } else if ((containerRef.current as any).webkitRequestFullscreen) {
          await (containerRef.current as any).webkitRequestFullscreen();
        }
        setExamStarted(true);
        setIsFullscreen(true);
      }
    } catch (err) {
      alert('Gagal memasuki mode layar penuh. Harap izinkan fullscreen untuk memulai ujian.');
    }
  };

  return (
    <div ref={containerRef} className="fixed inset-0 bg-slate-50 z-50 flex flex-col font-sans overflow-hidden">
      {errorMessage ? (
        <div className="flex-1 flex items-center justify-center p-6 text-center bg-slate-100">
          <div className="max-w-md w-full bg-white rounded-xl p-8 shadow-sm border border-red-200 space-y-6">
            <ShieldAlert className="w-16 h-16 text-red-600 mx-auto" />
            <h2 className="text-xl font-bold text-slate-900">Akses Ditolak</h2>
            <p className="text-slate-600 text-sm">{errorMessage}</p>
            <button onClick={onExit} className="w-full py-3 bg-slate-900 text-white rounded-lg font-bold uppercase tracking-widest text-xs">
              Kembali ke Menu Utama
            </button>
          </div>
        </div>
      ) : !examStarted ? (
        <div className="flex-1 flex items-center justify-center p-4 text-center bg-slate-100/50">
          <div className="max-w-md w-full bg-white rounded-xl p-6 md:p-8 shadow-sm border border-slate-200 space-y-6 md:space-y-8">
            <div className="flex justify-center">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                <ShieldAlert className="w-8 h-8 md:w-12 md:h-12 text-blue-600" />
              </div>
            </div>
            
            <div className="space-y-2">
              <h2 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight text-balance">Protokol Ujian</h2>
              <p className="text-slate-500 text-[10px] uppercase tracking-widest font-bold">
                Siswa: {name}
              </p>
            </div>

            <div className="bg-slate-50 rounded-lg p-4 md:p-5 border border-slate-100">
              <ul className="text-left space-y-3 md:space-y-4 text-xs md:text-sm text-slate-600">
                <li className="flex items-start gap-3">
                  <div className="mt-1 flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full" />
                  <p>Wajib menggunakan mode <span className="font-bold text-slate-900">Layar Penuh</span>.</p>
                </li>
                <li className="flex items-start gap-3">
                  <div className="mt-1 flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full" />
                  <p>Semua perpindahan tab akan <span className="font-bold text-slate-900">tercatat otomatis</span>.</p>
                </li>
                <li className="flex items-start gap-3">
                  <div className="mt-1 flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full" />
                  <p>Klik kanan dan Copy-Paste <span className="font-bold text-slate-900">tidak diizinkan</span>.</p>
                </li>
              </ul>
            </div>

            <button
              onClick={startExam}
              className="w-full py-3 md:py-4 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-all flex items-center justify-center space-x-2 shadow-blue-100 shadow-xl active:scale-[0.98]"
            >
              <Maximize className="w-4 h-4 md:w-5 md:h-5" />
              <span className="text-sm md:text-base tracking-tight">INISIALISASI SESI AMAN</span>
            </button>
            
            <button onClick={onExit} className="text-slate-400 text-[10px] uppercase font-bold tracking-widest hover:text-slate-600 active:text-slate-800">
              BATALKAN DAN KEMBALI
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col relative overflow-hidden h-full">
          {/* Header Bar - More compact on mobile */}
          <header className="h-10 md:h-12 bg-white border-b border-slate-200 flex items-center justify-between px-3 md:px-6 flex-shrink-0">
            <div className="flex items-center gap-2 md:gap-4 overflow-hidden">
              <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
                <span className="flex h-1.5 w-1.5 md:h-2 md:w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <p className="hidden md:block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active</p>
              </div>
              <div className="h-3 md:h-4 w-px bg-slate-200"></div>
              <p className="text-[11px] md:text-xs font-bold text-slate-700 truncate max-w-[120px]">{name}</p>
            </div>
            
            <div className="flex items-center gap-2 md:gap-6">
              {warningCount > 0 && (
                <div className={`flex items-center gap-1 px-1.5 py-0.5 md:px-3 md:py-1 rounded-md border ${
                  warningCount <= 6 ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                  warningCount <= 8 ? 'bg-amber-50 text-amber-600 border-amber-100' :
                  'bg-red-50 text-red-600 border-red-100'
                }`}>
                  <AlertTriangle className="w-3 h-3" />
                  <span className="text-[9px] md:text-[10px] font-bold uppercase shrink-0">
                    Log: {warningCount}
                    {warningCount === 9 && (
                      <span className="ml-2 animate-pulse">
                        - PERINGATAN KERAS! SATU KALI LAGI ANDA KELUAR OTOMATIS
                      </span>
                    )}
                  </span>
                </div>
              )}
              <button 
                onClick={() => {
                  if(confirm('Akhiri sesi dan keluar?')) {
                    onExit();
                  }
                }}
                className="px-2 py-1 bg-slate-900 text-white rounded-md text-[9px] md:text-[10px] font-bold uppercase tracking-wider hover:bg-slate-800 transition-colors"
              >
                Keluar
              </button>
            </div>
          </header>

          {/* Warning Overlay when not fullscreen */}
          {!isFullscreen && (
            <div className="absolute inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="max-w-sm w-full bg-white rounded-xl p-6 md:p-8 text-center space-y-4 md:space-y-6 shadow-2xl border border-red-200">
                <div className="w-12 h-12 md:w-16 md:h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto">
                  <AlertTriangle className="w-6 h-6 md:w-8 md:h-8 text-red-600" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base md:text-lg font-bold text-slate-900 tracking-tight">PELANGGARAN PROTOKOL</h3>
                  <p className="text-slate-500 text-xs md:text-sm">
                    Mode Layar Penuh wajib aktif selama ujian berlangsung.
                  </p>
                </div>
                <button
                  onClick={startExam}
                  className="w-full py-3 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 transition-all flex items-center justify-center space-x-2"
                >
                  <Maximize className="w-4 h-4" />
                  <span className="text-sm">KEMBALIKAN LAYAR PENUH</span>
                </button>
              </div>
            </div>
          )}

          {/* The LMS Iframe */}
          <div className="flex-1 bg-slate-200 relative overflow-hidden flex flex-col h-full">
            <div className="bg-blue-50 border-b border-blue-100 p-1.5 md:p-2 text-[9px] md:text-[10px] text-blue-700 flex items-center justify-center gap-1.5 text-center leading-tight">
              <Info className="w-2.5 h-2.5 md:w-3 md:h-3 shrink-0" />
              <span>Gunakan Chrome dan izinkan "Cookies" untuk fitur login LMS.</span>
            </div>
            <iframe 
              src="https://lms-smkn3soppeng.com/" 
              className="w-full h-full border-none bg-white flex-1"
              title="LMS SMKN 3 Soppeng"
              sandbox="allow-forms allow-scripts allow-same-origin allow-popups allow-storage-access-by-user-activation"
            />

            {/* Floating Camera Preview */}
            <div className="absolute bottom-4 right-4 w-28 h-36 md:w-40 md:h-52 bg-slate-900 rounded-lg overflow-hidden border-2 border-white shadow-2xl z-40 group">
              <div className="absolute inset-0 bg-slate-800 flex items-center justify-center text-slate-500">
                <ShieldAlert className="w-6 h-6 animate-pulse" />
              </div>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="absolute inset-0 w-full h-full object-cover mirror"
                style={{ transform: 'scaleX(-1)' }}
              />
              <div className="absolute top-2 left-2 flex items-center gap-1.5 px-1.5 py-0.5 bg-red-600 rounded-full">
                <span className="w-1 h-1 md:w-1.5 md:h-1.5 bg-white rounded-full animate-pulse"></span>
                <span className="text-[7px] md:text-[9px] text-white font-black uppercase tracking-tighter">Pengawasan</span>
              </div>
              <div className="absolute bottom-2 left-0 right-0 text-center">
                <span className="bg-slate-900/40 backdrop-blur-sm text-[7px] md:text-[8px] text-white/80 px-1.5 py-0.5 rounded tracking-[0.2em] font-medium">
                  Copyright 2026 @aafadea
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
