import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { useEffect, useState } from 'react';
import { getPointsTransactions, subscribeToPointsTransactions, getRedeemedBenefits, findUserByEmail } from '../../services/storage';
import { RefreshCw, Ticket, Gift, Building, Star, Clock, CheckCircle2, AlertTriangle, TrendingUp } from 'lucide-react';

export default function Pontos() {
  const { user, updateUserSession } = useAuth();
  const pontos = user?.pontos || 0;
  const [transactions, setTransactions] = useState([]);
  const [redeemed, setRedeemed] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      // Atualiza o saldo de pontos buscando o usuário atualizado
      const freshUser = await findUserByEmail(user.email);
      if (freshUser && freshUser.pontos !== user.pontos) {
        updateUserSession(freshUser);
      }
      
      const transData = await getPointsTransactions(user.id);
      setTransactions(transData);

      const redeemedData = await getRedeemedBenefits(user.id);
      setRedeemed(redeemedData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.id, user?.pontos]);

  useEffect(() => {
    if (!user?.id) return;

    const unsub = subscribeToPointsTransactions(user.id, (payload) => {
      if (payload.eventType === 'INSERT' && payload.new) {
        setTransactions(prev => [payload.new, ...prev]);
      }
    });

    return unsub;
  }, [user?.id]);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('pt-BR') + ' ' + date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const creditTransactions = transactions.filter(t => t.tipo === 'credito');
  const debitTransactions = transactions.filter(t => t.tipo === 'debito');

  return (
    <DashboardLayout 
      title="Extrato e Recompensas"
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
      <div className="flex flex-col gap-10">
        
        {/* Premium Balance Header */}
        <div className="bg-blue-600 p-10 rounded-[3rem] shadow-2xl text-white flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-3xl rounded-full -mr-32 -mt-32"></div>
          <div className="relative z-10">
            <p className="text-blue-100 font-bold uppercase tracking-widest text-xs mb-3">Saldo Disponível</p>
            <div className="flex items-center gap-4">
              <div className="bg-white/20 p-4 rounded-3xl backdrop-blur-md shadow-inner">
                <Star size={48} className="text-yellow-400" fill="currentColor" />
              </div>
              <div>
                <span className="text-7xl font-black">{pontos}</span>
                <span className="text-2xl font-bold text-blue-200 ml-2">pts</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 bg-white/10 backdrop-blur-xl p-8 rounded-[2rem] border border-white/20 min-w-[280px]">
            <div className="flex justify-between items-center mb-4">
              <span className="text-xs font-black uppercase tracking-widest text-blue-100">Nível Cidadão</span>
              <span className="text-xs font-black bg-white text-blue-600 px-3 py-1 rounded-full shadow-sm">Bronze</span>
            </div>
            <div className="w-full bg-blue-900/40 rounded-full h-3 mb-3 shadow-inner">
              <div className="bg-white h-full rounded-full transition-all duration-1000" style={{ width: `${Math.min((pontos / 1000) * 100, 100)}%` }}></div>
            </div>
            <div className="flex justify-between text-[10px] font-bold text-blue-200 uppercase tracking-tighter">
              <span>0 pts</span>
              <span>Próximo nível: 1000 pts</span>
            </div>
          </div>
        </div>

        {/* Extrato de Pontos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Pontos Recebidos */}
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8 flex flex-col h-[500px]">
            <div className="flex items-center gap-4 mb-8">
              <div className="bg-green-50 text-green-600 p-3 rounded-2xl"><TrendingUp size={24} /></div>
              <h2 className="text-xl font-black text-slate-800 tracking-tight">Histórico de Ganhos</h2>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto custom-scrollbar pr-4">
              {creditTransactions.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center opacity-20">
                  <Gift size={48} className="mb-4" />
                  <p className="font-bold">Sem ganhos recentes</p>
                </div>
              ) : (
                creditTransactions.map((t) => (
                  <div key={t.id} className="flex justify-between items-center p-5 bg-slate-50 hover:bg-green-50 transition-colors rounded-2xl border border-slate-50 group">
                    <div>
                      <p className="text-sm font-bold text-slate-800">{t.descricao}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{formatDate(t.created_at)}</p>
                    </div>
                    <span className="text-xl font-black text-green-600 group-hover:scale-110 transition-transform">+{t.pontos}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Pontos Gastos */}
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8 flex flex-col h-[500px]">
            <div className="flex items-center gap-4 mb-8">
              <div className="bg-red-50 text-red-600 p-3 rounded-2xl"><Gift size={24} /></div>
              <h2 className="text-xl font-black text-slate-800 tracking-tight">Histórico de Resgates</h2>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto custom-scrollbar pr-4">
              {debitTransactions.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center opacity-20">
                  <RefreshCw size={48} className="mb-4" />
                  <p className="font-bold">Sem gastos recentes</p>
                </div>
              ) : (
                debitTransactions.map((t) => (
                  <div key={t.id} className="flex justify-between items-center p-5 bg-slate-50 hover:bg-red-50 transition-colors rounded-2xl border border-slate-50 group">
                    <div>
                      <p className="text-sm font-bold text-slate-800">{t.descricao}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{formatDate(t.created_at)}</p>
                    </div>
                    <span className="text-xl font-black text-red-600 group-hover:scale-110 transition-transform">-{t.pontos}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Benefícios Resgatados (Vouchers) */}
        <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 p-10">
          <div className="flex items-center gap-4 mb-10">
            <div className="bg-blue-50 text-blue-600 p-3 rounded-2xl"><Ticket size={24} /></div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Meus Vouchers Disponíveis</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {redeemed.length === 0 ? (
              <div className="col-span-full py-20 text-center opacity-30">
                <Gift size={64} className="mx-auto text-slate-400 mb-6" />
                <p className="text-xl font-black text-slate-500 uppercase tracking-widest">Nenhum voucher ativo</p>
              </div>
            ) : (
              redeemed.map(r => (
                <div key={r.id} className="group relative border border-slate-100 rounded-[2.5rem] p-8 overflow-hidden bg-gradient-to-br from-white to-slate-50 shadow-sm hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
                  <div className="absolute -right-8 -top-8 text-blue-600/5 rotate-12 transition-transform group-hover:rotate-45 duration-700">
                    <Ticket size={180} />
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-blue-600 mb-4 bg-blue-50 w-fit px-3 py-1 rounded-full shadow-sm">
                      <Building size={14} /> {r.empresa}
                    </div>
                    <h3 className="font-black text-slate-800 text-2xl mb-2 leading-tight group-hover:text-blue-600 transition-colors">{r.nome}</h3>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-8">Resgatado em {r.data}</p>
                    
                    <div className="bg-slate-900 text-white rounded-2xl p-6 text-center shadow-lg group-hover:bg-blue-600 transition-colors">
                      <p className="text-[10px] uppercase tracking-widest text-slate-500 font-black mb-2 group-hover:text-blue-100">CÓDIGO DO VOUCHER</p>
                      <p className="text-3xl font-black tracking-[0.2em]">{r.code}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
