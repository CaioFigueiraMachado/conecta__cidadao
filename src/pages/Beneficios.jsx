import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Gift, Star, Search, ArrowRight, Zap, Info, ShoppingBag, Lock, Check, Loader2, Award, Heart } from 'lucide-react';
import { getAllBenefits, getRedeemedBenefits, redeemBenefit, subscribeToBenefits } from '../services/storage';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';

export default function Beneficios() {
  const { user, updateUserSession } = useAuth();
  const [benefits, setBenefits] = useState([]);
  const [filter, setFilter] = useState('Todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [resgatados, setResgatados] = useState([]);
  const [resgatando, setResgatando] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const data = await getAllBenefits();
      setBenefits(data);
      if (user?.id) {
        const r = await getRedeemedBenefits(user.id);
        setResgatados(r.map(x => x.benefit_id));
      }
      setLoading(false);
    };
    fetchData();

    const unsubBenefits = subscribeToBenefits(() => {
      getAllBenefits().then(setBenefits);
    });

    return () => {
      if (unsubBenefits) unsubBenefits();
    };
  }, [user?.id]);

  const categories = ['Todos', 'Alimentação', 'Lazer', 'Varejo', 'Serviços'];

  const filtered = benefits.filter(b => {
    const matchCat = filter === 'Todos' || b.categoria === filter;
    const matchSearch = (b.nome || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.empresa || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleResgatar = async (benefit) => {
    if (!user) {
      Swal.fire({ icon: 'warning', title: 'Login necessário', text: 'Faça login para resgatar benefícios.', confirmButtonColor: '#2563eb' });
      return;
    }
    if (user.pontos < benefit.pontos) {
      Swal.fire({ icon: 'error', title: 'Pontos insuficientes', text: 'Você não possui pontos suficientes para este resgate.', confirmButtonColor: '#2563eb' });
      return;
    }
    if (resgatados.includes(benefit.id)) {
      Swal.fire({ icon: 'info', title: 'Já resgatado', text: 'Este benefício já foi resgatado por você.', confirmButtonColor: '#2563eb' });
      return;
    }

    const confirm = await Swal.fire({
      title: 'Confirmar Resgate?',
      html: `<b>${benefit.nome}</b><br>Custo: ${benefit.pontos} pontos`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Resgatar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#2563eb',
      cancelButtonColor: '#64748b'
    });

    if (!confirm.isConfirmed) return;

    setResgatando(benefit.id);
    try {
      const novosPontos = user.pontos - benefit.pontos;
      const redeemResult = await redeemBenefit(user.id, benefit);
      updateUserSession({ ...user, pontos: novosPontos });
      setResgatados(prev => [...prev, benefit.id]);
      Swal.fire({
        icon: 'success',
        title: 'Sucesso!',
        html: `<b>Código:</b> ${redeemResult.code || 'VOUCHER123'}<br>Apresente no local.`,
        confirmButtonColor: '#2563eb'
      });
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Erro', text: error.message, confirmButtonColor: '#2563eb' });
    } finally {
      setResgatando(null);
    }
  };

  return (
    <Layout>
      {/* Hero Section */}
      <div className="bg-slate-900 text-white py-24 relative overflow-hidden">
        <div className="absolute inset-0 opacity-25 bg-[url('https://images.unsplash.com/photo-1472851294608-062f824d29cc?q=80&w=1200&auto=format&fit=crop')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/50 to-slate-900"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black mb-4 sm:mb-6 tracking-tight">Benefícios e <span className="text-blue-500">Recompensas.</span></h1>
          <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Sua cidadania gera valor real. Troque seus pontos por benefícios exclusivos em nossos parceiros locais.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-20 relative z-10">
        <div className="space-y-32">
          
          {/* Seção 1: Como Funciona (Estilo Split) */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
             <div className="space-y-6 sm:space-y-8">
                <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-widest">
                  <Award size={14} /> Economia Circular
                </div>
                <h2 className="text-3xl sm:text-4xl font-black text-slate-800 leading-tight tracking-tight">
                  Pontos que fortalecem <br /><span className="text-blue-600 underline decoration-wavy decoration-2 underline-offset-4 sm:underline-offset-8">sua cidade.</span>
                </h2>
                <div className="space-y-4 sm:space-y-6 text-base sm:text-lg text-slate-600 leading-relaxed font-medium">
                  <p>
                    Ao reportar e validar ocorrências, você ganha pontos de cidadania. Esses pontos são a "moeda social" do nosso ecossistema.
                  </p>
                  <p>
                    Utilize seus pontos para obter descontos e brindes em padarias, cafeterias e lojas do seu bairro. Você ganha, o comércio local cresce e a cidade melhora.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 pt-2 sm:pt-4">
                   {[
                     { label: 'Pontos/Reporte', val: '+50', icon: Zap },
                     { label: 'Parceiros Ativos', val: '120+', icon: ShoppingBag }
                   ].map((item, i) => (
                     <div key={i} className="flex items-center gap-3">
                        <div className="bg-blue-600 text-white p-2 rounded-lg"><item.icon size={18} /></div>
                        <div><p className="text-lg sm:text-xl font-black text-slate-800">{item.val}</p><p className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase">{item.label}</p></div>
                     </div>
                   ))}
                </div>
             </div>

             <div className="relative">
                <div className="bg-white p-6 sm:p-8 rounded-3xl sm:rounded-[3.5rem] shadow-2xl border border-slate-50 rotate-1">
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-4">
                        <div className="h-40 bg-blue-100 rounded-3xl overflow-hidden"><img src="https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=400" className="w-full h-full object-cover" alt="Cafe" /></div>
                        <div className="p-4 bg-slate-50 rounded-2xl">
                           <p className="font-bold text-slate-800 text-sm">Café Premium</p>
                           <p className="text-xs text-blue-600 font-black">200 PTS</p>
                        </div>
                      </div>
                      <div className="space-y-4 mt-8">
                        <div className="h-40 bg-purple-100 rounded-3xl overflow-hidden"><img src="https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?q=80&w=400" className="w-full h-full object-cover" alt="Retail" /></div>
                        <div className="p-4 bg-slate-50 rounded-2xl">
                           <p className="font-bold text-slate-800 text-sm">Voucher R$ 20</p>
                           <p className="text-xs text-blue-600 font-black">500 PTS</p>
                        </div>
                      </div>
                   </div>
                   <div className="absolute -top-6 -right-6 bg-yellow-400 text-white p-6 rounded-full shadow-xl animate-bounce">
                      <Star size={24} fill="currentColor" />
                   </div>
                </div>
             </div>
          </section>

          {/* Seção 2: O Catálogo */}
          <section id="catalogo">
            <div className="bg-white p-6 sm:p-8 md:p-12 rounded-3xl sm:rounded-[4rem] shadow-xl border border-slate-50">
              <div className="flex flex-col md:flex-row items-center gap-4 sm:gap-6 mb-8 sm:mb-12">
                <div className="relative flex-1 w-full">
                  <Search className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input
                    type="text"
                    placeholder="Buscar benefício..."
                    className="w-full pl-12 sm:pl-16 pr-6 sm:pr-8 py-4 sm:py-5 bg-slate-50 border-none rounded-2xl sm:rounded-3xl focus:ring-2 focus:ring-blue-500/20 transition-all font-bold text-sm sm:text-base text-slate-700"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto scrollbar-hide">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setFilter(cat)}
                      className={`px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.15em] transition-all whitespace-nowrap border ${filter === cat ? 'bg-blue-600 text-white border-transparent shadow-lg shadow-blue-100' : 'bg-white text-slate-400 border-slate-100 hover:border-blue-200'
                        }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-10">
                {loading ? (
                  <div className="col-span-full py-20 text-center">
                    <Loader2 size={40} className="animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-widest">Carregando recompensas...</p>
                  </div>
                ) : filtered.length === 0 ? (
                  <div className="col-span-full py-12 sm:py-20 text-center bg-slate-50 rounded-3xl sm:rounded-[3rem] border border-dashed border-slate-200">
                    <ShoppingBag size={40} className="mx-auto text-slate-200 mb-4 sm:w-[48px] sm:h-[48px]" />
                    <p className="text-base sm:text-lg font-black text-slate-400 uppercase">Nenhum resultado encontrado.</p>
                  </div>
                ) : filtered.map(b => (
                  <div key={b.id} className="group bg-white rounded-3xl sm:rounded-[3rem] overflow-hidden border border-slate-100 shadow-sm hover:shadow-2xl transition-all duration-500">
                    <div className="relative h-48 sm:h-56 bg-slate-100 overflow-hidden">
                      <img src={b.imagem || `https://images.unsplash.com/photo-1559056199-641a0ac8b55e?q=80&w=800`} alt={b.nome} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      <div className="absolute top-4 sm:top-6 right-4 sm:right-6 bg-white/95 backdrop-blur-md px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl font-black text-blue-600 text-[10px] sm:text-xs shadow-xl flex items-center gap-1.5">
                        <Star size={14} fill="currentColor" /> {b.pontos} PTS
                      </div>
                    </div>
                    <div className="p-6 sm:p-10">
                      <div className="flex flex-wrap items-center gap-2 mb-3 sm:mb-4">
                        <span className="text-[9px] sm:text-[10px] font-black text-blue-500 uppercase tracking-widest bg-blue-50 px-2 sm:px-3 py-1 rounded-lg">{b.categoria}</span>
                        <span className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest">{b.empresa}</span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black text-slate-800 mb-3 sm:mb-4 tracking-tight group-hover:text-blue-600 transition-colors">{b.nome}</h3>
                      <p className="text-xs sm:text-sm text-slate-400 font-medium leading-relaxed mb-6 sm:mb-8 line-clamp-2">
                        {b.descricao || `Válido em ${b.empresa}. Use seus pontos acumulados para resgatar este voucher e aproveitar!`}
                      </p>
                      <button
                        onClick={() => handleResgatar(b)}
                        disabled={resgatando === b.id || resgatados.includes(b.id) || (!user || user.pontos < b.pontos)}
                        className={`w-full py-4 rounded-3xl font-black text-[9px] uppercase tracking-[0.2em] shadow-xl transition-all flex items-center justify-center gap-2 ${resgatados.includes(b.id)
                          ? 'bg-green-100 text-green-700 cursor-default'
                          : !user
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : user.pontos < b.pontos
                              ? 'bg-red-50 text-red-500 border border-red-100'
                              : 'bg-slate-900 text-white hover:bg-blue-600 group-hover:translate-y-[-2px]'
                          }`}
                      >
                        {resgatando === b.id ? <Loader2 size={16} className="animate-spin" /> : resgatados.includes(b.id) ? <Check size={16} /> : !user ? <Lock size={16} /> : user.pontos < b.pontos ? <Lock size={16} /> : 'RESGATAR AGORA'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Seção 3: CTA Final (Padronizado) */}
          <section className="text-center py-10">
            <h2 className="text-4xl font-black text-slate-800 mb-8">Quer ganhar mais <span className="text-blue-600 underline decoration-wavy decoration-2 underline-offset-8">pontos?</span></h2>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to={user ? `/dashboard/${user.role}` : '/login'} className="bg-blue-600 text-white px-10 py-4 rounded-full font-black hover:bg-blue-700 transition-all shadow-2xl shadow-blue-100 flex items-center justify-center gap-2">
                REPORTAR AGORA <ArrowRight size={20} />
              </Link>
              <Link to="/mapa" className="bg-white text-slate-800 border border-slate-200 px-10 py-4 rounded-full font-black hover:bg-slate-50 transition-all shadow-sm flex items-center justify-center gap-2">
                VER MAPA
              </Link>
            </div>
          </section>

        </div>
      </div>
    </Layout>
  );
}
