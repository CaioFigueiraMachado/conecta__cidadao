import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import { getAllReports, subscribeToReports } from '../../services/storage';
import { AlertCircle, Clock, CheckCircle, BarChart3, TrendingUp, MessageSquare, ArrowUpRight, ShieldAlert, MapPin, Loader2 } from 'lucide-react';

export default function DashboardOrgao() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, pendentes: 0, emAndamento: 0, resolvidos: 0, eficiencia: 0 });

  const loadReports = async () => {
    try {
      const all = await getAllReports();
      const data = all || [];
      setReports(data);
      
      const pendentes = data.filter(r => r.status === 'Pendente').length;
      const emAndamento = data.filter(r => r.status === 'Em andamento').length;
      const resolvidos = data.filter(r => r.status === 'Resolvido').length;
      const total = data.length;
      const eficiencia = total > 0 ? Math.round((resolvidos / total) * 100) : 0;
      
      setStats({ total, pendentes, emAndamento, resolvidos, eficiencia });
    } catch (e) {
      console.error("Erro ao carregar relatórios:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
    const unsub = subscribeToReports(loadReports);
    return unsub;
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Carregando Painel...">
        <div className="h-96 flex flex-col items-center justify-center">
          <Loader2 className="animate-spin text-blue-600 mb-4" size={40} />
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Preparando dados operacionais...</p>
        </div>
      </DashboardLayout>
    );
  }

  const alertaPrioritario = reports.find(r => r.urgencia === 'Alta' && r.status !== 'Resolvido');

  const metricas = [
    { label: 'Demandas Totais', value: stats.total, icon: BarChart3, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Pendentes Agora', value: stats.pendentes, icon: AlertCircle, color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'Em Execução', value: stats.emAndamento, icon: Clock, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Eficiência Urbanística', value: `${stats.eficiencia}%`, icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50' }
  ];

  return (
    <DashboardLayout title="Painel Operacional">
      
      {/* Alertas Críticos */}
      <div className="mb-6 sm:mb-10 flex flex-col lg:flex-row gap-4 sm:gap-6">
        <div className={`flex-1 ${alertaPrioritario ? 'bg-red-600' : 'bg-slate-900'} rounded-3xl sm:rounded-[3rem] p-6 sm:p-10 text-white shadow-2xl relative overflow-hidden group`}>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-[100px] rounded-full group-hover:scale-150 transition-transform duration-1000"></div>
          <div className="relative z-10 flex items-center gap-4 sm:gap-8">
            <div className="bg-white/15 p-3 sm:p-5 rounded-2xl sm:rounded-[2rem] backdrop-blur-md border border-white/10 flex-shrink-0">
              <ShieldAlert size={26} className={alertaPrioritario ? 'animate-pulse' : ''} />
            </div>
            <div className="min-w-0">
              <p className="text-white/60 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.3em] mb-1 sm:mb-2">Status de Emergência</p>
              {alertaPrioritario ? (
                <>
                  <h3 className="text-lg sm:text-2xl font-black mb-1 tracking-tight truncate">{alertaPrioritario.titulo}</h3>
                  <div className="flex items-center gap-2 text-red-100/80 text-xs font-bold uppercase tracking-wider">
                    <MapPin size={12} className="flex-shrink-0" /> <span className="truncate">{alertaPrioritario.local}</span>
                  </div>
                </>
              ) : (
                <h3 className="text-base sm:text-xl font-black text-white tracking-tight">Todas as áreas operando sob normalidade</h3>
              )}
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 sm:p-10 rounded-3xl sm:rounded-[3rem] shadow-sm border border-slate-100 flex items-center gap-5 sm:gap-8 hover:shadow-xl hover:border-blue-100 transition-all duration-500">
          <div className="bg-blue-50 p-3 sm:p-5 rounded-2xl sm:rounded-[2rem] text-blue-600 border border-blue-100/50 flex-shrink-0">
            <MessageSquare size={26} />
          </div>
          <div>
            <p className="text-slate-400 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] mb-1 sm:mb-2">Feedback da População</p>
            <h4 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tighter">4.8 <span className="text-sm text-slate-300 font-bold">/ 5.0</span></h4>
            <div className="flex items-center gap-1.5 mt-1.5">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-green-500 text-[10px] font-black uppercase tracking-widest">Nível Excelente</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-10">
        {metricas.map((m, i) => (
          <div key={i} className="bg-white p-5 sm:p-8 rounded-3xl sm:rounded-[2.5rem] shadow-sm border border-slate-100 group hover:shadow-xl hover:border-blue-100 transition-all duration-500">
            <div className={`w-10 h-10 sm:w-14 sm:h-14 rounded-2xl ${m.bg} ${m.color} flex items-center justify-center mb-4 sm:mb-6 group-hover:scale-110 transition-transform duration-500`}>
              <m.icon size={20} />
            </div>
            <p className="text-slate-400 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] mb-1">{m.label}</p>
            <p className="text-2xl sm:text-4xl font-black text-slate-800 tracking-tighter">{m.value}</p>
          </div>
        ))}
      </div>

      {/* Área de Atividade Recente */}
      <div className="bg-white rounded-3xl sm:rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-5 sm:p-8 border-b border-slate-50 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 bg-slate-50/30">
          <div>
            <h3 className="text-base sm:text-xl font-black text-slate-800 tracking-tight">Fluxo Operacional de Demandas</h3>
            <p className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 hidden sm:block">Monitoramento em tempo real das vias urbanas</p>
          </div>
          <Link to="/dashboard/orgao/demandas" className="px-4 py-2.5 sm:px-6 sm:py-3 bg-slate-900 text-white rounded-xl sm:rounded-2xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 transition-all flex items-center gap-2 shadow-lg shadow-slate-200 self-start">
            Gerenciar Fila <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-4 sm:px-10 py-4 sm:py-5 text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest">Protocolo / Título</th>
                <th className="px-4 sm:px-10 py-4 sm:py-5 text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest hidden md:table-cell">Localização</th>
                <th className="px-4 sm:px-10 py-4 sm:py-5 text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest">Urgência</th>
                <th className="px-4 sm:px-10 py-4 sm:py-5 text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest text-right hidden sm:table-cell">Data</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {reports.length > 0 ? reports.slice(0, 6).map((r) => (
                <tr key={r.id} className="hover:bg-blue-50/30 transition-colors group">
                  <td className="px-4 sm:px-10 py-4 sm:py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 bg-slate-100 text-slate-400 rounded-xl flex items-center justify-center font-black text-[9px] sm:text-[10px] group-hover:bg-blue-600 group-hover:text-white transition-all flex-shrink-0">#{r.id.toString().slice(-4)}</div>
                      <div className="min-w-0">
                        <span className="text-xs sm:text-sm font-black text-slate-800 block group-hover:text-blue-600 transition-colors truncate max-w-[150px] sm:max-w-none">{r.titulo}</span>
                        <span className="text-[9px] font-black text-slate-300 uppercase tracking-tighter">{r.categoria}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 sm:px-10 py-4 sm:py-6 hidden md:table-cell">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                      <MapPin size={12} className="text-slate-300" /> {r.local}
                    </div>
                  </td>
                  <td className="px-4 sm:px-10 py-4 sm:py-6">
                    <span className={`text-[9px] font-black uppercase px-2 sm:px-3 py-1 rounded-full border ${
                      r.urgencia === 'Alta' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-blue-50 text-blue-600 border-blue-100'
                    }`}>{r.urgencia}</span>
                  </td>
                  <td className="px-4 sm:px-10 py-4 sm:py-6 text-right text-[10px] font-black text-slate-300 uppercase hidden sm:table-cell">{r.data}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" className="px-10 py-20 text-center opacity-30">
                    <BarChart3 size={40} className="mx-auto mb-4" />
                    <p className="text-xs font-black uppercase tracking-widest">Aguardando novas demandas...</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </DashboardLayout>
  );
}
