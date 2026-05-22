import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { getBenefitsByPartner, getRedeemedByPartner } from '../../services/storage';
import { Award, Ticket, Users, TrendingUp, Star, Clock, ArrowUpRight, BarChart3, Sparkles } from 'lucide-react';

export default function DashboardParceiro() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ active: 0, redeemed: 0, totalPoints: 0 });
  const [recentRedeems, setRecentRedeems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      if (!user?.id || !user?.name) return;

      const [benefits, redeems] = await Promise.all([
        getBenefitsByPartner(user.id),
        getRedeemedByPartner(user.name)
      ]);

      setStats({
        active: benefits.length,
        redeemed: redeems.length,
        totalPoints: redeems.reduce((acc, r) => acc + (r.pontos || 0), 0)
      });
      setRecentRedeems(redeems.slice(0, 5));
      setLoading(false);
    };
    loadData();
  }, [user]);

  const cards = [
    { title: 'Recompensas Ativas', value: stats.active, icon: Award, color: 'blue', desc: 'Itens no catálogo' },
    { title: 'Vouchers Resgatados', value: stats.redeemed, icon: Ticket, color: 'green', desc: 'Total de conversões' },
    { title: 'Pontos Distribuídos', value: stats.totalPoints, icon: Star, color: 'yellow', desc: 'Economia gerada' },
    { title: 'Alcance Estimado', value: stats.redeemed * 12, icon: Users, color: 'purple', desc: 'Visualizações de marca' },
  ];

  return (
    <DashboardLayout title="Painel da Empresa">
      <div className="space-y-8">

        {/* Welcome Header */}
        <div className="bg-slate-900 rounded-3xl sm:rounded-[3rem] p-6 sm:p-10 text-white relative overflow-hidden shadow-2xl">
          <div className="absolute right-0 top-0 w-1/3 h-full bg-blue-600/20 blur-[100px]"></div>
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 sm:gap-8">
            <div className="text-left w-full md:w-auto">
              <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-400 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-widest mb-3 sm:mb-4">
                <Sparkles size={12} /> Dashboard de Parceiro
              </div>
              <h2 className="text-2xl sm:text-4xl font-black mb-1 sm:mb-2">Olá, {user?.name}! </h2>
              <p className="text-sm sm:text-base text-slate-400 font-medium">Sua parceria está gerando impacto positivo na cidade.</p>
            </div>
            <div className="flex gap-3 sm:gap-4 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
              <div className="bg-white/10 backdrop-blur-md p-4 sm:p-6 rounded-2xl sm:rounded-[2rem] border border-white/10 text-center flex-1 md:flex-initial">
                <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase mb-1">Status</p>
                <p className="text-base sm:text-xl font-black text-green-400">ATIVO</p>
              </div>
              <div className="bg-white/10 backdrop-blur-md p-4 sm:p-6 rounded-2xl sm:rounded-[2rem] border border-white/10 text-center flex-1 md:flex-initial">
                <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase mb-1">Impacto</p>
                <p className="text-base sm:text-xl font-black text-blue-400">ALTO</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {cards.map((card, i) => (
            <div key={i} className="bg-white p-5 sm:p-8 rounded-3xl sm:rounded-[2.5rem] shadow-sm border border-slate-100 hover:shadow-xl transition-all group">
              <div className={`w-10 h-10 sm:w-14 sm:h-14 bg-${card.color}-50 text-${card.color}-600 rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-6 group-hover:scale-110 transition-transform`}>
                <card.icon size={20} className="sm:w-[28px] sm:h-[28px]" />
              </div>
              <p className="text-[9px] sm:text-sm font-bold text-slate-400 uppercase tracking-widest mb-1 truncate">{card.title}</p>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-800 mb-1.5 sm:mb-2">{card.value}</h3>
              <div className="flex items-center gap-1.5 text-[9px] sm:text-[10px] font-bold text-slate-400 truncate">
                <TrendingUp size={12} className="text-green-500 flex-shrink-0" /> <span className="truncate">{card.desc}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          {/* Últimos Resgates */}
          <div className="lg:col-span-8 bg-white rounded-3xl sm:rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-5 sm:p-8 border-b border-slate-50 flex justify-between items-center">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="bg-blue-50 text-blue-600 p-1.5 sm:p-2 rounded-lg sm:rounded-xl"><Clock size={18} className="sm:w-[20px] sm:h-[20px]" /></div>
                <h3 className="text-base sm:text-lg font-black text-slate-800">Resgates Recentes</h3>
              </div>
              <button className="text-[10px] sm:text-xs font-black text-blue-600 hover:underline">VER TODOS</button>
            </div>
            <div className="divide-y divide-slate-50">
              {loading ? (
                <div className="p-8 sm:p-10 text-center text-slate-400 font-bold uppercase text-[10px] sm:text-xs">Carregando dados...</div>
              ) : recentRedeems.length === 0 ? (
                <div className="p-12 sm:p-20 text-center">
                  <Ticket size={40} className="mx-auto text-slate-100 mb-4 sm:w-[48px] sm:h-[48px]" />
                  <p className="text-slate-400 font-bold text-xs sm:text-sm uppercase">Nenhum resgate ainda.</p>
                </div>
              ) : (
                recentRedeems.map(r => (
                  <div key={r.id} className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0 hover:bg-slate-50/50 transition-colors">
                    <div className="flex items-center gap-3 sm:gap-4">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 bg-slate-100 rounded-full flex items-center justify-center font-black text-slate-500 text-[10px] sm:text-xs flex-shrink-0">
                        {r.users?.name?.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-slate-800 truncate">{r.users?.name}</p>
                        <p className="text-[9px] sm:text-[10px] text-slate-400 font-medium truncate">{r.nome}</p>
                      </div>
                    </div>
                    <div className="flex justify-between sm:block items-center mt-2 sm:mt-0 pt-2 sm:pt-0 border-t sm:border-0 border-slate-50">
                      <p className="text-[10px] sm:text-xs font-black text-blue-600 tracking-widest bg-blue-50 px-2 sm:px-3 py-1 rounded-lg border border-blue-100">{r.code}</p>
                      <p className="text-[8px] sm:text-[9px] text-slate-400 font-bold sm:mt-1 uppercase">{r.data}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quick Tips / Chart Placeholder */}
          <div className="lg:col-span-4 space-y-4 sm:space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-3xl sm:rounded-[2.5rem] shadow-sm border border-slate-100">
              <div className="flex items-center gap-2 sm:gap-3 mb-5 sm:mb-6">
                <div className="bg-purple-50 text-purple-600 p-1.5 sm:p-2 rounded-lg sm:rounded-xl"><BarChart3 size={18} className="sm:w-[20px] sm:h-[20px]" /></div>
                <h3 className="text-base sm:text-lg font-black text-slate-800">Desempenho</h3>
              </div>
              <div className="space-y-4 sm:space-y-6">
                <div>
                  <div className="flex justify-between mb-1.5 sm:mb-2"><span className="text-[10px] sm:text-xs font-bold text-slate-500">Popularidade</span><span className="text-[10px] sm:text-xs font-black text-slate-800">85%</span></div>
                  <div className="w-full bg-slate-100 h-1.5 sm:h-2 rounded-full overflow-hidden">
                    <div className="bg-purple-500 h-full w-[85%] rounded-full"></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1.5 sm:mb-2"><span className="text-[10px] sm:text-xs font-bold text-slate-500">Retenção</span><span className="text-[10px] sm:text-xs font-black text-slate-800">62%</span></div>
                  <div className="w-full bg-slate-100 h-1.5 sm:h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-500 h-full w-[62%] rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-blue-600 p-6 sm:p-8 rounded-3xl sm:rounded-[2.5rem] text-white shadow-xl relative overflow-hidden group cursor-pointer">
              <div className="absolute -right-4 -bottom-4 w-24 h-24 sm:w-32 sm:h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform"></div>
              <h4 className="font-black mb-1.5 sm:mb-2 flex items-center gap-2 text-sm sm:text-base">Dica do Dia <Sparkles size={14} className="sm:w-[16px] sm:h-[16px]" /></h4>
              <p className="text-blue-100 text-[10px] sm:text-xs font-medium leading-relaxed">Oferecer recompensas de menor valor (como cafés ou descontos) aumenta a frequência de visitas à sua loja.</p>
              <div className="mt-4 sm:mt-6 flex items-center gap-1.5 sm:gap-2 text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-white">
                SABER MAIS <ArrowUpRight size={12} className="sm:w-[14px] sm:h-[14px]" />
              </div>
            </div>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
