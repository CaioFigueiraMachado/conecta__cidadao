import { useState, useEffect } from 'react';
import Header from './Header';
import Footer from './Footer';
import { getSystemSettings } from '../services/storage';
import { Megaphone } from 'lucide-react';

export default function Layout({ children, hideFooter = false }) {
  const [globalAlert, setGlobalAlert] = useState('');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const settings = await getSystemSettings();
        setGlobalAlert(settings?.global_alert || '');
      } catch (e) {
        console.error("Erro ao carregar alerta:", e);
      }
    };
    fetchSettings();
  }, []);

  return (
    <div className={`flex flex-col ${hideFooter ? 'h-screen overflow-hidden' : 'min-h-screen'} bg-slate-50`}>
      {globalAlert && (
        <div className="bg-blue-600 text-white px-4 py-2.5 flex items-center justify-center gap-3 relative z-[60] shadow-lg animate-in slide-in-from-top duration-500">
          <Megaphone size={14} className="animate-bounce flex-shrink-0" />
          <p className="text-[10px] md:text-xs font-black uppercase tracking-widest text-center">
            {globalAlert}
          </p>
        </div>
      )}
      <Header />
      <main className={`flex-grow relative ${hideFooter ? 'overflow-hidden' : ''}`}>
        {children}
      </main>
      {!hideFooter && <Footer />}
    </div>
  );
}
