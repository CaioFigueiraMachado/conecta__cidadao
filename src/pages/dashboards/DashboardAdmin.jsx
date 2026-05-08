import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import {
  getAllReports, getAllUsers, getPartnerRequests, resolvePartnerRequest,
  subscribeToPartnerRequests, updateReportApproval
} from '../../services/storage';
import {
  Users, FileWarning, CheckCircle, ShieldAlert, TrendingUp, Clock,
  ArrowUpRight, Building, Check, X, BarChart3, ShieldCheck, Eye, EyeOff
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';

export default function DashboardAdmin() {
  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);
  const [partnerRequests, setPartnerRequests] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  const loadData = async () => {
    try {
      const [r, u, pr] = await Promise.all([
        getAllReports(),
        getAllUsers(),
        getPartnerRequests()
      ]);
      setReports(r || []);
      setUsers(u || []);
      setPartnerRequests(pr || []);
    } catch (error) {
      console.error("Erro ao carregar dados do Admin:", error);
    }
  };

  useEffect(() => {
    loadData();
    const unsub = subscribeToPartnerRequests(loadData);
    return unsub;
  }, []);

  const handleResolve = async (id, accept) => {
    const result = await Swal.fire({
      icon: accept ? 'question' : 'warning',
      title: accept ? 'Aprovar parceria?' : 'Recusar solicitação?',
      text: accept ? 'O usuário terá sua conta promovida para Parceiro.' : 'A solicitação será recusada.',
      showCancelButton: true,
      confirmButtonColor: accept ? '#2563eb' : '#ef4444',
      confirmButtonText: 'Confirmar',
      cancelButtonText: 'Cancelar',
    });
    if (!result.isConfirmed) return;
    try {
      await resolvePartnerRequest(id, accept);
      loadData();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Erro', text: err.message });
    }
  };

  const handleModeration = async (id, approve) => {
    try {
      await updateReportApproval(id, approve);
      loadData();
      Swal.fire({ icon: 'success', title: approve ? 'Ocorrência Aprovada' : 'Ocorrência Ocultada', timer: 1500, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Erro', text: err.message });
    }
  };

  const pendentes = reports.filter(r => r.status === 'Pendente').length;
  const resolvidos = reports.filter(r => r.status === 'Resolvido').length;
  const emAndamento = reports.filter(r => r.status === 'Em andamento').length;
  const totalOcorrencias = reports.length;
  const taxaResolucao = totalOcorrencias > 0 ? Math.round((resolvidos / totalOcorrencias) * 100) : 0;

  const categorias = reports.reduce((acc, r) => {
    if (r.categoria) acc[r.categoria] = (acc[r.categoria] || 0) + 1;
    return acc;
  }, {});
  const topCategorias = Object.entries(categorias).sort((a, b) => b[1] - a[1]).slice(0, 4);

  const stats = [
    { label: 'Total Ocorrências', value: totalOcorrencias, icon: FileWarning, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Usuários Ativos', value: users.length, icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Parcerias Ativas', value: users.filter(u => u.role === 'parceiro').length, icon: Building, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Taxa de Sucesso', value: `${taxaResolucao}%`, icon: CheckCircle, color: 'text-orange-600', bg: 'bg-orange-50' },
  ];

  const pendingRequests = partnerRequests.filter(r => r.status === 'pendente').length;

  return (
    <DashboardLayout title="Painel Estratégico do Administrador">

      {/* Tabs */}
      <div className="flex gap-2 mb-8 bg-white p-2 rounded-2xl border border-slate-100 shadow-sm w-fit overflow-x-auto max-w-full">
        {[
          { id: 'overview', label: 'Visão Geral', icon: TrendingUp },

          { id: 'moderation', label: 'Moderação de Fotos', icon: ShieldCheck },
          { id: 'partners', label: `Solicitações ${pendingRequests > 0 ? `(${pendingRequests})` : ''}`, icon: Building },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${activeTab === tab.id
              ? 'bg-slate-900 text-white shadow-lg shadow-slate-200'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
          >
            <tab.icon size={16} /> {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((s, i) => (
              <div key={i} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 hover:shadow-md transition-all">
                <div className={`w-12 h-12 rounded-2xl ${s.bg} ${s.color} flex items-center justify-center mb-4`}><s.icon size={22} /></div>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">{s.label}</p>
                <span className="text-3xl font-black text-slate-800">{s.value}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
              <div className="flex justify-between items-center mb-10">
                <h3 className="text-xl font-black text-slate-800">Demandas por Categoria</h3>
                <Link to="/mapa" className="text-xs font-black text-blue-600 uppercase tracking-widest hover:underline">Ver no Mapa Global</Link>
              </div>
              <div className="space-y-8">
                {topCategorias.map(([cat, count]) => (
                  <div key={cat} className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-black text-slate-700 uppercase tracking-widest">{cat}</span>
                      <span className="text-xs font-black text-slate-400">{Math.round((count / totalOcorrencias) * 100)}%</span>
                    </div>
                    <div className="w-full h-3 bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                      <div className="bg-slate-900 h-full rounded-full transition-all duration-1000" style={{ width: `${(count / totalOcorrencias) * 100}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full"></div>
              <h3 className="text-xl font-black mb-8 flex items-center gap-3"><Clock size={20} className="text-blue-400" /> Histórico Recente</h3>
              <div className="space-y-6">
                {reports.slice(0, 4).map(r => (
                  <div key={r.id} className="flex gap-4 items-start group">
                    <div className={`w-2 h-10 rounded-full flex-shrink-0 ${r.status === 'Resolvido' ? 'bg-emerald-500' : 'bg-orange-500'}`}></div>
                    <div>
                      <p className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors truncate w-40">{r.titulo}</p>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{r.data}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === 'bi' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          {/* Gráfico de Barras Customizado */}
          <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
            <div className="flex justify-between items-start mb-12">
              <div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tighter">Fluxo de Ocorrências</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Análise de volume dos últimos 12 meses</p>
              </div>
              <div className="flex gap-2">
                <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase"><div className="w-2 h-2 bg-blue-600 rounded-full"></div> Resolvidos</div>
              </div>
            </div>

            <div className="h-64 flex items-end gap-3 px-2 border-b border-slate-100 pb-4">
              {[35, 55, 40, 80, 60, 75, 100, 70, 50, 75, 90, 65].map((h, i) => (
                <div key={i} className="flex-1 bg-slate-50 rounded-2xl relative group min-w-[20px]">
                  <div
                    className="absolute bottom-0 left-0 right-0 bg-blue-600 rounded-2xl transition-all duration-1000 group-hover:bg-slate-900 group-hover:scale-y-105"
                    style={{ height: `${h}%` }}
                  ></div>
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-black px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                    {h * 2}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-6 px-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
              <span>Jan</span><span>Mar</span><span>Jun</span><span>Set</span><span>Dez</span>
            </div>
          </div>

          {/* Card de Impacto Financeiro */}
          <div className="bg-slate-900 p-10 rounded-[3.5rem] text-white flex flex-col justify-between shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 blur-[100px] rounded-full"></div>
            <div>
              <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mb-6 border border-white/10">
                <TrendingUp className="text-blue-400" size={28} />
              </div>
              <h3 className="text-2xl font-black mb-1 tracking-tight">Economia Urbana</h3>
              <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em]">Impacto Social Estimado</p>
            </div>

            <div className="my-10">
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black text-blue-400 tracking-tighter">R$ 42.5k</span>
                <ArrowUpRight className="text-emerald-500" size={24} />
              </div>
              <p className="text-sm text-slate-400 mt-4 leading-relaxed font-medium">
                Valor economizado através de manutenções preventivas e ações rápidas da comunidade.
              </p>
            </div>

            <div className="space-y-4">
              <div className="p-5 bg-white/5 rounded-[2rem] border border-white/10 backdrop-blur-sm">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-3">
                  <span className="text-slate-400">Eficiência de Resolução</span>
                  <span className="text-blue-400">88%</span>
                </div>
                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="w-[88%] h-full bg-blue-500 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.6)]"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'moderation' && (
        <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden animate-in fade-in">
          <div className="p-10 border-b border-slate-50 flex justify-between items-center">
            <h3 className="text-xl font-black text-slate-800">Moderação de Ocorrências</h3>
            <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{reports.length} totais</span>
          </div>
          <div className="divide-y divide-slate-50">
            {reports.map(r => (
              <div key={r.id} className="p-8 flex items-center justify-between hover:bg-slate-50/50 transition-all group">
                <div className="flex items-center gap-6">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border ${r.is_approved ? 'bg-emerald-50 text-emerald-500 border-emerald-100' : 'bg-red-50 text-red-500 border-red-100 animate-pulse'}`}>
                    {r.is_approved ? <Eye size={24} /> : <EyeOff size={24} />}
                  </div>
                  <div>
                    <h4 className="font-black text-slate-800 text-lg group-hover:text-blue-600 transition-colors">{r.titulo}</h4>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">{r.categoria} · {r.local}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => handleModeration(r.id, !r.is_approved)}
                    className={`px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${r.is_approved ? 'bg-red-50 text-red-600 hover:bg-red-600 hover:text-white' : 'bg-emerald-600 text-white hover:bg-emerald-700'}`}
                  >
                    {r.is_approved ? 'Ocultar Ocorrência' : 'Aprovar Ocorrência'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'partners' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {partnerRequests.length > 0 ? partnerRequests.map(req => (
              <div key={req.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
                <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl rounded-full -mr-16 -mt-16 opacity-10 ${req.status === 'pendente' ? 'bg-orange-500' : 'bg-emerald-500'}`}></div>
                
                <div className="flex justify-between items-start mb-6">
                  <div className="w-14 h-14 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center border border-slate-100 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
                    <Building size={24} />
                  </div>
                  <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                    req.status === 'pendente' ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                  }`}>
                    {req.status}
                  </span>
                </div>

                <div className="mb-8">
                  <h4 className="text-xl font-black text-slate-800 mb-1 group-hover:text-blue-600 transition-colors">{req.empresa}</h4>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">{req.segmento}</p>
                </div>

                <div className="space-y-3 mb-8">
                  <div className="flex items-center gap-3 text-xs font-bold text-slate-500">
                    <Check size={14} className="text-blue-500" /> CNPJ: {req.cnpj || 'Não informado'}
                  </div>
                  <div className="flex items-center gap-3 text-xs font-bold text-slate-500">
                    <Check size={14} className="text-blue-500" /> Responsável: {req.responsavel || 'Não informado'}
                  </div>
                </div>

                {req.status === 'pendente' && (
                  <div className="flex gap-3 pt-6 border-t border-slate-50">
                    <button 
                      onClick={() => handleResolve(req.id, false)} 
                      className="flex-1 py-3 bg-red-50 text-red-600 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all active:scale-95 flex items-center justify-center gap-2"
                    >
                      <X size={14} /> Recusar
                    </button>
                    <button 
                      onClick={() => handleResolve(req.id, true)} 
                      className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-95 flex items-center justify-center gap-2"
                    >
                      <Check size={14} /> Aprovar Parceiro
                    </button>
                  </div>
                )}
              </div>
            )) : (
              <div className="col-span-full bg-white p-20 rounded-[3rem] border border-slate-100 text-center opacity-40">
                <Building size={48} className="mx-auto mb-4 text-slate-300" />
                <p className="text-xs font-black uppercase tracking-widest">Nenhuma solicitação pendente</p>
              </div>
            )}
          </div>
        </div>
      )}

    </DashboardLayout>
  );
}
