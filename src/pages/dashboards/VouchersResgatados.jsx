import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { Ticket, Search, Loader2, User, Calendar, CheckCircle2, RefreshCw } from 'lucide-react';
import { getRedeemedByPartner } from '../../services/storage';
import { useAuth } from '../../contexts/AuthContext';

export default function VouchersResgatados() {
  const { user } = useAuth();
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const loadData = async () => {
    if (!user?.name) return;
    setLoading(true);
    const data = await getRedeemedByPartner(user.name);
    setVouchers(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [user?.name]);

  const filtered = vouchers.filter(v => 
    (v.users?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (v.code || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (v.nome || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout 
      title="Vouchers Resgatados"
      headerAction={
        <button 
          onClick={loadData} 
          disabled={loading}
          className="p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-500 transition-all active:scale-90 disabled:opacity-50 flex items-center gap-2 group"
          title="Sincronizar Dados"
        >
          <RefreshCw size={16} className={`${loading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
          <span className="text-[10px] font-black uppercase tracking-widest hidden sm:block">Atualizar</span>
        </button>
      }
    >
      <div className="space-y-8">
        
        {/* Header & Busca */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
           <div className="max-w-md w-full relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Buscar por nome, código ou item..." 
                className="w-full pl-12 pr-6 py-3 rounded-2xl bg-white border border-slate-100 shadow-sm focus:ring-2 focus:ring-blue-500/20 outline-none font-medium transition-all"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
           </div>
           <div className="flex items-center gap-2 bg-white px-5 py-3 rounded-2xl border border-slate-100 shadow-sm">
              <Ticket size={20} className="text-blue-600" />
              <span className="text-sm font-bold text-slate-700">{vouchers.length} Vouchers Totais</span>
           </div>
        </div>

        {/* Lista de Vouchers */}
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
           <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                 <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100">
                       <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Cidadão / Contato</th>
                       <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Item Resgatado</th>
                       <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Código de Validação</th>
                       <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Data do Resgate</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-50">
                    {loading ? (
                      <tr><td colSpan="4" className="py-20 text-center"><Loader2 className="animate-spin mx-auto text-blue-600 mb-4" /><p className="text-xs font-bold text-slate-400 uppercase">Buscando resgates...</p></td></tr>
                    ) : filtered.length === 0 ? (
                      <tr><td colSpan="4" className="py-20 text-center">
                        <Ticket size={48} className="mx-auto text-slate-200 mb-4" />
                        <p className="text-slate-400 font-bold text-sm uppercase">Nenhum voucher encontrado.</p>
                      </td></tr>
                    ) : (
                      filtered.map(v => (
                        <tr key={v.id} className="hover:bg-slate-50/50 transition-colors">
                           <td className="px-8 py-6">
                              <div className="flex items-center gap-3">
                                 <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center font-bold flex-shrink-0">
                                    {v.users?.name?.charAt(0).toUpperCase()}
                                 </div>
                                 <div>
                                    <p className="text-sm font-bold text-slate-800 leading-tight">{v.users?.name}</p>
                                    <p className="text-[10px] text-slate-400 font-medium">{v.users?.email}</p>
                                 </div>
                              </div>
                           </td>
                           <td className="px-8 py-6">
                              <div className="flex items-center gap-2">
                                 <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                 <span className="text-sm font-semibold text-slate-700">{v.nome}</span>
                              </div>
                           </td>
                           <td className="px-8 py-6">
                              <span className="bg-slate-100 text-slate-700 px-4 py-2 rounded-xl font-black text-xs tracking-widest border border-slate-200">
                                 {v.code}
                              </span>
                           </td>
                           <td className="px-8 py-6 text-right">
                              <div className="inline-flex items-center gap-2 text-slate-400">
                                 <Calendar size={14} />
                                 <span className="text-xs font-bold">{v.data}</span>
                              </div>
                           </td>
                        </tr>
                      ))
                    )}
                 </tbody>
              </table>
           </div>
        </div>

        {/* Info Card */}
        <div className="bg-blue-600 p-8 rounded-[2.5rem] text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-blue-100">
           <div className="flex items-center gap-5">
              <div className="bg-white/20 p-4 rounded-3xl"><CheckCircle2 size={32} /></div>
              <div>
                 <h4 className="text-lg font-black leading-tight">Validação de Vouchers</h4>
                 <p className="text-blue-100 text-sm font-medium">Sempre confira o código apresentado pelo cidadão com o código desta lista.</p>
              </div>
           </div>
           <button className="bg-white text-blue-600 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-50 transition-all">
              Tutorial de Validação
           </button>
        </div>

      </div>
    </DashboardLayout>
  );
}
