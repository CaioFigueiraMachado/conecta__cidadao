import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { 
  Plus, Trash2, Award, Star, Loader2, Package, 
  Image as ImageIcon, Upload, TrendingUp, Users, 
  CheckCircle2, AlertCircle, Search, Filter, Eye, RefreshCw
} from 'lucide-react';
import { 
  getBenefitsByPartner, 
  addBenefit, 
  deleteBenefit, 
  subscribeToBenefits,
  getRedeemedByPartner 
} from '../../services/storage';
import { useAuth } from '../../contexts/AuthContext';
import Swal from 'sweetalert2';

export default function MeusBeneficios() {
  const { user } = useAuth();
  const [benefits, setBenefits] = useState([]);
  const [redemptions, setRedemptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [form, setForm] = useState({ nome: '', categoria: 'Varejo', pontos: 100, descricao: '', imagem: '' });

  const loadData = async () => {
    if (!user?.id) return;
    const [benefitsData, redemptionsData] = await Promise.all([
      getBenefitsByPartner(user.id),
      getRedeemedByPartner(user.name)
    ]);
    setBenefits(benefitsData);
    setRedemptions(redemptionsData);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
    const unsub = subscribeToBenefits(loadData);
    return unsub;
  }, [user?.id, user?.name]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        Swal.fire({ icon: 'error', title: 'Arquivo muito grande', text: 'A imagem deve ter no máximo 2MB.' });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm({ ...form, imagem: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.imagem) {
      Swal.fire({ icon: 'warning', title: 'Imagem obrigatória', text: 'Por favor, selecione uma foto para a recompensa.' });
      return;
    }
    setAdding(true);
    try {
      await addBenefit({ ...form, partnerId: user.id, empresa: user.name });
      await loadData();
      Swal.fire({ icon: 'success', title: 'Benefício Criado!', confirmButtonColor: '#2563eb' });
      setForm({ nome: '', categoria: 'Varejo', pontos: 100, descricao: '', imagem: '' });
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Erro', text: err.message });
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Excluir benefício?',
      text: 'Esta ação não pode ser desfeita.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      confirmButtonText: 'Sim, excluir'
    });
    if (result.isConfirmed) {
      await deleteBenefit(id);
      loadData();
    }
  };

  const filtrados = benefits.filter(b => b.nome.toLowerCase().includes(searchTerm.toLowerCase()));

  // Cálculo de Performance Real
  const totalPontosCirculados = redemptions.reduce((acc, r) => acc + (r.pontos || 0), 0);
  const mediaPontosPorResgate = redemptions.length > 0 ? (totalPontosCirculados / redemptions.length).toFixed(0) : 0;

  return (
    <DashboardLayout 
      title="Gestão de Benefícios"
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
        
        {/* 📊 Métricas Dinâmicas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
           {[
             { label: 'Total de Itens', value: benefits.length, icon: Package, color: 'blue' },
             { label: 'Resgates Totais', value: redemptions.length, icon: TrendingUp, color: 'emerald' },
             { label: 'Pontos Circulados', value: totalPontosCirculados, icon: Award, color: 'purple' },
             { label: 'Média de Pontos', value: mediaPontosPorResgate, icon: Star, color: 'amber' },
           ].map((s, i) => (
             <div key={i} className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 flex items-center gap-5">
                <div className={`w-12 h-12 bg-${s.color}-50 text-${s.color}-600 rounded-2xl flex items-center justify-center`}><s.icon size={24} /></div>
                <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">{s.label}</p>
                   <p className="text-xl font-black text-slate-800 leading-none">{s.value}</p>
                </div>
             </div>
           ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* 📝 Painel de Cadastro */}
          <div className="lg:col-span-4 bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100 h-fit sticky top-8">
            <div className="flex items-center gap-4 mb-8">
               <div className="bg-blue-50 text-blue-600 p-3 rounded-2xl"><Plus size={24} /></div>
               <div>
                  <h3 className="text-xl font-black text-slate-800">Novo Item</h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Crie recompensas exclusivas</p>
               </div>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Título do Benefício</label>
                <input required type="text" value={form.nome} onChange={e => setForm({...form, nome: e.target.value})} placeholder="Ex: Café da Manhã Completo" className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none focus:ring-4 focus:ring-blue-500/10 outline-none font-bold text-slate-700 transition-all" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Pontuação</label>
                  <div className="relative">
                    <Award className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                    <input required type="number" value={form.pontos} onChange={e => setForm({...form, pontos: parseInt(e.target.value)})} className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-50 border-none focus:ring-4 focus:ring-blue-500/10 outline-none font-black text-slate-700 transition-all" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Categoria</label>
                  <select value={form.categoria} onChange={e => setForm({...form, categoria: e.target.value})} className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none focus:ring-4 focus:ring-blue-500/10 outline-none font-black text-slate-700 transition-all appearance-none cursor-pointer">
                    <option>Varejo</option>
                    <option>Alimentação</option>
                    <option>Lazer</option>
                    <option>Serviços</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Descrição Comercial</label>
                <textarea rows="3" value={form.descricao} onChange={e => setForm({...form, descricao: e.target.value})} placeholder="Descreva os detalhes da oferta..." className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none focus:ring-4 focus:ring-blue-500/10 outline-none font-medium text-slate-700 transition-all resize-none"></textarea>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Visual da Recompensa</label>
                <div className="relative group">
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" id="benefit-img" />
                  <label htmlFor="benefit-img" className="flex flex-col items-center justify-center w-full h-44 border-4 border-dashed border-slate-100 rounded-[2.5rem] bg-slate-50 hover:bg-slate-100 transition-all cursor-pointer overflow-hidden relative group">
                    {form.imagem ? (
                      <>
                        <img src={form.imagem} className="w-full h-full object-cover" alt="Preview" />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Upload className="text-white" size={32} />
                        </div>
                      </>
                    ) : (
                      <div className="text-center">
                        <div className="bg-white p-4 rounded-2xl shadow-sm mb-3 mx-auto w-fit"><ImageIcon className="text-blue-500" size={32} /></div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Upload Imagem</span>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              <button type="submit" disabled={adding} className="w-full bg-blue-600 text-white font-black py-5 rounded-[2rem] shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all flex items-center justify-center gap-3 disabled:opacity-50 active:scale-95">
                {adding ? <Loader2 className="animate-spin" /> : <Plus size={22} />}
                CRIAR RECOMPENSA
              </button>
            </form>
          </div>

          {/* 📂 Catálogo em Grid */}
          <div className="lg:col-span-8 space-y-8">
             <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100">
                <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8">
                   <div className="flex items-center gap-3">
                      <h3 className="text-2xl font-black text-slate-800">Catálogo Ativo</h3>
                      <div className="bg-emerald-50 text-emerald-500 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5">
                         <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div> Online
                      </div>
                   </div>
                   
                   <div className="relative w-full md:w-80">
                      <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                      <input 
                         type="text" 
                         placeholder="Pesquisar itens..." 
                         value={searchTerm}
                         onChange={(e) => setSearchTerm(e.target.value)}
                         className="w-full pl-12 pr-6 py-3.5 rounded-2xl bg-slate-50 border-none focus:ring-4 focus:ring-blue-500/10 font-bold text-slate-600 outline-none transition-all"
                      />
                   </div>
                </div>

                {loading ? (
                  <div className="py-32 text-center">
                     <Loader2 className="animate-spin mx-auto text-blue-600 mb-6" size={40} />
                     <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Sincronizando com o banco...</p>
                  </div>
                ) : filtrados.length === 0 ? (
                  <div className="py-32 text-center bg-slate-50/50 rounded-[3rem] border border-dashed border-slate-200">
                     <Package size={56} className="mx-auto text-slate-200 mb-6" />
                     <p className="text-slate-400 font-black text-xs uppercase tracking-[0.2em]">Nenhum item encontrado no catálogo</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     {filtrados.map(b => {
                        const bRedemptions = redemptions.filter(r => r.benefit_id === b.id).length;
                        return (
                          <div key={b.id} className="group bg-white p-5 rounded-[2.5rem] border border-slate-100 hover:border-blue-600 hover:shadow-2xl transition-all duration-500 relative overflow-hidden">
                             <div className="relative h-48 rounded-[2rem] overflow-hidden mb-6">
                                <img src={b.imagem || 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?q=80&w=600'} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="" />
                                <div className="absolute top-4 right-4 flex gap-2">
                                   <div className="bg-white/90 backdrop-blur-md px-3 py-1 rounded-xl text-[9px] font-black uppercase text-blue-600 shadow-sm">{b.categoria}</div>
                                </div>
                                <div className="absolute bottom-4 left-4">
                                   <div className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-black shadow-lg flex items-center gap-1.5">
                                      <Award size={14} /> {b.pontos} Pts
                                   </div>
                                </div>
                             </div>
                             
                             <div className="px-2">
                                <h4 className="text-lg font-black text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">{b.nome}</h4>
                                <p className="text-xs text-slate-500 font-medium mb-6 line-clamp-2 leading-relaxed">{b.descricao || 'Sem descrição cadastrada.'}</p>
                                
                                <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                                   <div className="flex items-center gap-2 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                      <Users size={14} /> {bRedemptions} Resgates
                                   </div>
                                   <button onClick={() => handleDelete(b.id)} className="p-3 text-red-100 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all">
                                      <Trash2 size={20} />
                                   </button>
                                </div>
                             </div>
                          </div>
                        );
                     })}
                  </div>
                )}
             </div>

             <div className="bg-slate-900 p-10 rounded-[4rem] text-white flex flex-col md:flex-row items-center gap-8 relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 blur-[100px] rounded-full"></div>
                <div className="bg-white/10 p-5 rounded-[2.5rem] border border-white/10 text-blue-400"><TrendingUp size={40} /></div>
                <div className="flex-1 text-center md:text-left">
                   <h4 className="text-2xl font-black mb-2 tracking-tight">Análise de Performance</h4>
                   <p className="text-slate-400 text-sm font-medium leading-relaxed">
                      {redemptions.length > 0 
                        ? `Seus benefícios já geraram ${redemptions.length} resgates. Isso representa um engajamento contínuo com a comunidade local!`
                        : "Aguardando os primeiros resgates para gerar estatísticas detalhadas de engajamento."}
                   </p>
                </div>
                <div className="bg-white/5 border border-white/10 px-6 py-3 rounded-2xl">
                   <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Status de Rede</p>
                   <p className="text-xs font-bold text-emerald-400">Ativo & Visível</p>
                </div>
             </div>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
