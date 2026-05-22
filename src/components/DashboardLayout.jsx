import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Home, List, Map as MapIcon, Award, User, LogOut, Settings, Star, Sparkles, 
  ChevronDown, LayoutDashboard, Megaphone, ShieldAlert, Loader2, Menu, X
} from 'lucide-react';
import { getSystemSettings, subscribeToSettings } from '../services/storage';
import Swal from 'sweetalert2';

export default function DashboardLayout({ children, title, headerAction }) {
  const { user, logout } = useAuth();
  const [globalAlert, setGlobalAlert] = useState('');
  const [maintenance, setMaintenance] = useState(false);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const location = useLocation();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Fecha sidebar mobile ao mudar de página
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  // Busca configurações globais (Real-time)
  useEffect(() => {
    let isMounted = true;
    const fetchSettings = async () => {
      try {
        const settings = await getSystemSettings();
        if (isMounted && settings) {
          setGlobalAlert(settings.global_alert || '');
          setMaintenance(settings.maintenance_mode || false);
        }
      } catch (e) {
        console.error("Erro ao buscar settings:", e);
      } finally {
        if (isMounted) setLoadingSettings(false);
      }
    };
    fetchSettings();

    const unsub = subscribeToSettings((newSettings) => {
      if (isMounted && newSettings) {
        setGlobalAlert(newSettings.global_alert || '');
        setMaintenance(newSettings.maintenance_mode || false);
      }
    });

    return () => {
      isMounted = false;
      if (unsub) unsub();
    };
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const getLinks = () => {
    if (!user) return [];
    let base = [{ path: `/dashboard/${user.role}`, icon: Home, label: 'Visão Geral' }];
    if (user.role === 'cidadao') {
      base.push({ path: '/dashboard/cidadao/ocorrencias', icon: List, label: 'Minhas Ocorrências' }, { path: '/beneficios', icon: Award, label: 'Catálogo de Prêmios' }, { path: '/dashboard/cidadao/pontos', icon: Star, label: 'Meus Pontos' });
    } else if (user.role === 'parceiro') {
      base.push({ path: '/dashboard/parceiro/beneficios', icon: Award, label: 'Meus Benefícios' }, { path: '/dashboard/parceiro/vouchers', icon: Sparkles, label: 'Vouchers Resgatados' });
    } else if (user.role === 'orgao') {
      base.push({ path: '/dashboard/orgao/demandas', icon: List, label: 'Fila de Demandas' }, { path: '/dashboard/orgao/mapa', icon: MapIcon, label: 'Mapa Operacional' });
    } else if (user.role === 'admin') {
      base.push({ path: '/dashboard/admin/usuarios', icon: User, label: 'Gestão de Usuários' }, { path: '/dashboard/admin/config', icon: Settings, label: 'Configurações' });
    }
    return base;
  };

  const cidadaoLinks = user?.role && user?.role !== 'cidadao' ? [
    { path: '/dashboard/cidadao', icon: LayoutDashboard, label: 'Painel do Cidadão' },
    { path: '/dashboard/cidadao/ocorrencias', icon: List, label: 'Minhas Ocorrências' },
    { path: '/dashboard/cidadao/pontos', icon: Star, label: 'Meus Pontos' },
    { path: '/beneficios', icon: Award, label: 'Benefícios' },
  ] : [];

  if (loadingSettings) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-blue-600 mb-4" size={40} />
        <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-400">Sincronizando Sistema...</p>
      </div>
    );
  }

  const links = getLinks();
  const profilePic = user?.profilepic || user?.profilePic;
  const isAdmin = user?.role === 'admin';

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      {/* Sidebar Desktop */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b border-slate-100">
          <Link to="/" className="flex items-center gap-2">
            <img src="/logo.png" alt="Logo" className="w-8 h-8 object-contain" />
            <span className="font-bold text-lg text-slate-800">Conecta <span className="font-normal text-slate-600">Cidadão</span></span>
          </Link>
        </div>
        <div className="p-4 border-b border-slate-100">
          <div className="flex items-center gap-3 p-2">
            <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold flex-shrink-0 overflow-hidden border-2 border-slate-200">
              {profilePic ? <img src={profilePic} className="w-full h-full object-cover" alt="" /> : <span>{user?.name?.charAt(0).toUpperCase()}</span>}
            </div>
            <div className="flex-1 text-left min-w-0">
              <p className="text-sm font-semibold text-slate-800 leading-tight truncate">{user?.name}</p>
              <p className="text-xs text-slate-400 capitalize">{user?.role}</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto custom-scrollbar">
          {links.map((link) => (
            <Link key={link.path} to={link.path} className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${location.pathname === link.path ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}>
              <link.icon size={18} className={location.pathname === link.path ? 'text-blue-700' : 'text-slate-400'} /> {link.label}
            </Link>
          ))}
          {cidadaoLinks.length > 0 && (
            <>
              <div className="pt-4 pb-2"><p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest ml-4">Área do Cidadão</p></div>
              {cidadaoLinks.map((link) => (
                <Link key={link.path + '-cid'} to={link.path} className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${location.pathname === link.path ? 'bg-orange-50 text-orange-600' : 'text-slate-500 hover:bg-orange-50'}`}>
                  <link.icon size={18} className={location.pathname === link.path ? 'text-orange-500' : 'text-slate-300'} /> {link.label}
                </Link>
              ))}
            </>
          )}
        </nav>
        <div className="p-4 border-t border-slate-100"><button onClick={logout} className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"><LogOut size={18} /> Sair</button></div>
      </aside>

      {/* Backdrop para mobile sidebar */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 z-[80] md:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar Drawer Mobile */}
      <aside className={`fixed inset-y-0 left-0 w-64 bg-white z-[90] flex flex-col md:hidden transition-transform duration-300 ease-out transform border-r border-slate-200 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100">
          <Link to="/" className="flex items-center gap-2">
            <img src="/logo.png" alt="Logo" className="w-8 h-8 object-contain" />
            <span className="font-bold text-lg text-slate-800">Conecta <span className="font-normal text-slate-600">Cidadão</span></span>
          </Link>
          <button onClick={() => setIsSidebarOpen(false)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-500">
            <X size={20} />
          </button>
        </div>
        <div className="p-4 border-b border-slate-100">
          <div className="flex items-center gap-3 p-2">
            <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold flex-shrink-0 overflow-hidden border-2 border-slate-200">
              {profilePic ? <img src={profilePic} className="w-full h-full object-cover" alt="" /> : <span>{user?.name?.charAt(0).toUpperCase()}</span>}
            </div>
            <div className="flex-1 text-left min-w-0">
              <p className="text-sm font-semibold text-slate-800 leading-tight truncate">{user?.name}</p>
              <p className="text-xs text-slate-400 capitalize">{user?.role}</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto custom-scrollbar">
          {links.map((link) => (
            <Link key={link.path} to={link.path} className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${location.pathname === link.path ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}>
              <link.icon size={18} className={location.pathname === link.path ? 'text-blue-700' : 'text-slate-400'} /> {link.label}
            </Link>
          ))}
          {cidadaoLinks.length > 0 && (
            <>
              <div className="pt-4 pb-2"><p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest ml-4">Área do Cidadão</p></div>
              {cidadaoLinks.map((link) => (
                <Link key={link.path + '-cid'} to={link.path} className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${location.pathname === link.path ? 'bg-orange-50 text-orange-600' : 'text-slate-500 hover:bg-orange-50'}`}>
                  <link.icon size={18} className={location.pathname === link.path ? 'text-orange-500' : 'text-slate-300'} /> {link.label}
                </Link>
              ))}
            </>
          )}
        </nav>
        <div className="p-4 border-t border-slate-100">
          <button onClick={() => { setIsSidebarOpen(false); logout(); }} className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors">
            <LogOut size={18} /> Sair
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-8 relative z-10">
          <div className="flex items-center gap-2 sm:gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)} 
              className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl md:hidden"
              title="Abrir Menu"
            >
              <Menu size={20} />
            </button>
            <h1 className="text-base sm:text-xl font-semibold text-slate-800 truncate max-w-[120px] sm:max-w-none">{title || 'Dashboard'}</h1>
            {headerAction}
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative" ref={dropdownRef}>
              <button onClick={() => setDropdownOpen(!dropdownOpen)} className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-2 py-1.5 sm:px-3 sm:py-2 rounded-xl transition-all">
                <div className="w-7 h-7 sm:w-8 sm:h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm overflow-hidden flex-shrink-0">
                  {profilePic ? <img src={profilePic} className="w-full h-full object-cover" alt="" /> : user?.name?.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-semibold text-slate-700 hidden lg:block max-w-[120px] truncate">{user?.name}</span>
                <ChevronDown size={14} className="text-slate-400" />
              </button>
              {dropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl border border-slate-100 shadow-xl z-50 overflow-hidden animate-in slide-in-from-top-2 duration-200">
                  <div className="px-4 py-3 border-b border-slate-50">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{user?.role}</p>
                    <p className="text-sm font-bold text-slate-800 truncate">{user?.name}</p>
                  </div>
                  <Link to={`/dashboard/${user?.role}`} onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition-colors">
                    <LayoutDashboard size={15} className="text-slate-400" /> Meu Dashboard
                  </Link>
                  <Link to="/perfil" onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition-colors">
                    <User size={15} className="text-slate-400" /> Meu Perfil
                  </Link>
                  <div className="border-t border-slate-100">
                    <button onClick={() => { setDropdownOpen(false); logout(); }} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors">
                      <LogOut size={15} /> Sair do Sistema
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {globalAlert && !maintenance && (
          <div className="bg-blue-600 text-white px-8 py-3 flex items-center gap-3">
            <Megaphone size={16} className="animate-bounce" />
            <p className="text-sm font-bold truncate">{globalAlert}</p>
          </div>
        )}

        {maintenance && !isAdmin ? (
          <div className="flex-1 bg-white flex flex-col items-center justify-center p-6 sm:p-12 text-center">
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-red-50 text-red-500 rounded-[2.5rem] flex items-center justify-center animate-pulse mb-8"><Settings size={40} /></div>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 mb-4 tracking-tighter">Sistema em Manutenção</h2>
            <p className="text-slate-500 max-w-md mb-10 text-sm sm:text-lg">O Administrador ativou o modo de manutenção para realizar melhorias críticas. Voltaremos em instantes!</p>
            <Link to="/" className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-600 transition-all shadow-xl">Voltar para a Home</Link>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-50">
            {children}
          </div>
        )}
      </main>
    </div>
  );
}
