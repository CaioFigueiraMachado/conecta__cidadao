import { useState } from 'react';
import Layout from '../components/Layout';
import { 
  Building, Send, Loader2, CheckCircle, Briefcase, Globe, 
  BarChart3, Heart, Rocket, Award, ShieldCheck, ArrowRight, 
  Users, Star, Sparkles, Lock, MessageSquare, TrendingUp, Zap,
  CheckCircle2, MapPin, Mail, Phone, Tag
} from 'lucide-react';
import { addPartnerRequest } from '../services/storage';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';

export default function Parceiro() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [form, setForm] = useState({
    empresa: '', cnpj: '', responsavel: '', email: user?.email || '', telefone: '', ideia: '', beneficios: '', segmento: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addPartnerRequest({ ...form, userId: user?.id || null });
      setEnviado(true);
      setForm({ empresa: '', cnpj: '', responsavel: '', email: '', telefone: '', ideia: '', beneficios: '', segmento: '' });
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Erro ao enviar', text: error.message, confirmButtonColor: '#ef4444' });
    } finally {
      setLoading(false);
    }
  };

  if (enviado) {
    return (
      <Layout>
        <div className="bg-slate-50 min-h-screen flex items-center justify-center py-24 px-4">
          <div className="bg-white max-w-2xl w-full p-12 rounded-[3.5rem] shadow-2xl border border-slate-100 text-center">
            <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
              <ShieldCheck size={40} />
            </div>
            <h1 className="text-3xl font-black text-slate-800 mb-4 tracking-tight">Solicitação Recebida!</h1>
            <p className="text-slate-500 mb-10 leading-relaxed font-medium">
              Excelente! Sua proposta foi encaminhada para nossa equipe de parcerias estratégicas. Em até 48 horas entraremos em contato.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button onClick={() => setEnviado(false)} className="bg-slate-50 text-slate-500 px-8 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-100 transition-all">ENVIAR OUTRA</button>
              <Link to="/" className="bg-blue-600 text-white px-8 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all">VOLTAR AO INÍCIO</Link>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="bg-slate-900 text-white py-24 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=1200&auto=format&fit=crop')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/50 to-slate-900"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
           <div className="inline-flex items-center gap-2 bg-blue-600/20 text-blue-400 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.3em] border border-blue-600/30">
              <Zap size={14} fill="currentColor" /> Parcerias Estratégicas
           </div>
           <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-none">
              Sua marca no <br /><span className="text-blue-500">coração da cidade.</span>
           </h1>
           <p className="text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed font-medium">
             Seja um parceiro do Conecta Cidadão e transforme engajamento social em visibilidade e novos clientes para o seu negócio.
           </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-24">
        <div className="space-y-32">
          
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-10">
              <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest">
                <Rocket size={14} /> Crescimento Social
              </div>
              <h2 className="text-4xl font-black text-slate-800 leading-tight tracking-tight">
                Vantagens reais para <br />o <span className="text-blue-600">seu negócio.</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                {[
                  { icon: Users, title: 'Alcance Local', desc: 'Exposição direta para cidadãos ativos em sua região.' },
                  { icon: Star, title: 'Impacto Social', desc: 'Associe sua marca a uma causa de transformação urbana.' },
                  { icon: Briefcase, title: 'Novos Clientes', desc: 'Atraia fluxo através de benefícios e cupons exclusivos.' },
                  { icon: BarChart3, title: 'Métricas ESG', desc: 'Relatórios detalhados sobre o seu impacto social.' },
                ].map((item, i) => (
                  <div key={i} className="space-y-3">
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center"><item.icon size={24} /></div>
                    <h4 className="font-black text-slate-800">{item.title}</h4>
                    <p className="text-sm text-slate-500 font-medium leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <div className="absolute inset-0 bg-blue-600/10 blur-[100px] rounded-full"></div>
              <div className="relative bg-white p-5 rounded-[4rem] shadow-2xl border border-slate-100 -rotate-1">
                 <img 
                    src="https://images.unsplash.com/photo-1556740758-90de374c12ad?q=80&w=1200&auto=format&fit=crop" 
                    alt="Negócio local" 
                    className="rounded-[3.5rem] w-full h-[500px] object-cover"
                 />
                 <div className="absolute -bottom-10 -right-10 bg-blue-600 text-white p-8 rounded-[2.5rem] shadow-2xl max-w-xs rotate-2">
                    <MessageSquare size={24} className="mb-4 text-blue-200" />
                    <p className="text-xs font-medium italic leading-relaxed">"O Conecta Cidadão nos trouxe um novo perfil de cliente: engajado, local e fiel."</p>
                    <p className="mt-4 font-black text-blue-100 uppercase text-[9px] tracking-widest">Dono de Cafeteria Local</p>
                 </div>
              </div>
            </div>
          </section>

          {/* Form Section Redesigned */}
          <section id="form" className="max-w-4xl mx-auto w-full">
             <div className="bg-white p-10 md:p-16 rounded-[4rem] shadow-2xl border border-slate-100 relative">
                {!user ? (
                  <div className="text-center py-10 space-y-6">
                    <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-[2rem] flex items-center justify-center mx-auto"><Lock size={32} /></div>
                    <h3 className="text-2xl font-black text-slate-800 tracking-tight">Login Necessário</h3>
                    <p className="text-slate-500 font-medium leading-relaxed max-w-xs mx-auto">Conecte-se para enviar e acompanhar sua proposta de parceria.</p>
                    <Link to="/login" className="inline-flex items-center gap-3 bg-blue-600 text-white px-8 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-100">
                      FAZER LOGIN AGORA <ArrowRight size={16} />
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="text-center mb-12 space-y-2">
                       <h3 className="text-3xl font-black text-slate-800 tracking-tight text-center">Ficha de <span className="text-blue-600">Adesão</span></h3>
                       <p className="text-slate-400 font-bold uppercase text-[9px] tracking-[0.3em]">Preencha os dados da sua empresa</p>
                    </div>

                    <form className="space-y-8" onSubmit={handleSubmit}>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2 group">
                             <div className="flex items-center gap-2 mb-1">
                                <Building size={14} className="text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest group-focus-within:text-blue-500 transition-colors">Nome Fantasia</label>
                             </div>
                             <input required type="text" value={form.empresa} onChange={e => setForm({...form, empresa: e.target.value})} placeholder="Nome da Empresa" className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:bg-white focus:border-blue-500/10 font-bold text-slate-700 transition-all outline-none" />
                          </div>
                          <div className="space-y-2 group">
                             <div className="flex items-center gap-2 mb-1">
                                <Tag size={14} className="text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest group-focus-within:text-blue-500 transition-colors">CNPJ</label>
                             </div>
                             <input required type="text" value={form.cnpj} onChange={e => setForm({...form, cnpj: e.target.value})} placeholder="00.000.000/0000-00" className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:bg-white focus:border-blue-500/10 font-bold text-slate-700 transition-all outline-none" />
                          </div>
                       </div>

                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2 group">
                             <div className="flex items-center gap-2 mb-1">
                                <Mail size={14} className="text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest group-focus-within:text-blue-500 transition-colors">E-mail Corporativo</label>
                             </div>
                             <input required type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="contato@empresa.com" className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:bg-white focus:border-blue-500/10 font-bold text-slate-700 transition-all outline-none" />
                          </div>
                          <div className="space-y-2 group">
                             <div className="flex items-center gap-2 mb-1">
                                <Phone size={14} className="text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest group-focus-within:text-blue-500 transition-colors">WhatsApp</label>
                             </div>
                             <input required type="text" value={form.telefone} onChange={e => setForm({...form, telefone: e.target.value})} placeholder="(00) 00000-0000" className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 border-transparent focus:bg-white focus:border-blue-500/10 font-bold text-slate-700 transition-all outline-none" />
                          </div>
                       </div>

                       <div className="space-y-2 group">
                          <div className="flex items-center gap-2 mb-1">
                             <Star size={14} className="text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest group-focus-within:text-blue-500 transition-colors">Proposta de Benefícios</label>
                          </div>
                          <textarea required rows="3" value={form.beneficios} onChange={e => setForm({...form, beneficios: e.target.value})} placeholder="O que deseja oferecer em troca de pontos?" className="w-full px-6 py-4 rounded-[2rem] bg-slate-50 border-2 border-transparent focus:bg-white focus:border-blue-500/10 font-bold text-slate-700 transition-all outline-none resize-none"></textarea>
                       </div>

                       <div className="pt-4">
                          <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-black py-4.5 rounded-[2rem] shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50 group">
                             {loading ? <Loader2 className="animate-spin" /> : <Send size={18} />}
                             <span className="text-[10px] uppercase tracking-[0.2em]">{loading ? 'ENVIANDO...' : 'ENVIAR PROPOSTA'}</span>
                             <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                          </button>
                       </div>
                    </form>
                  </>
                )}
             </div>
          </section>

          <section className="text-center pb-10">
            <h2 className="text-3xl font-black text-slate-800 mb-8 tracking-tight">Pronto para elevar seu negócio?</h2>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <a href="#form" className="bg-blue-600 text-white px-10 py-3.5 rounded-full font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-3">
                QUERO ME INSCREVER <ArrowRight size={16} />
              </a>
              <Link to="/quem-somos" className="bg-white text-slate-800 border border-slate-200 px-10 py-3.5 rounded-full font-black text-[10px] uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm flex items-center justify-center gap-3">
                SAIBA MAIS
              </Link>
            </div>
          </section>

        </div>
      </div>
    </Layout>
  );
}
