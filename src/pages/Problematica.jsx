import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { useAuth } from '../contexts/AuthContext';
import { AlertTriangle, MapPin, Zap, Trash2, Accessibility, Droplets, ArrowRight, TrendingUp, Info, ShieldAlert } from 'lucide-react';

export default function Problematica() {
  const { user } = useAuth();
  const actionLink = user ? `/dashboard/${user.role}` : '/login';

  return (
    <Layout>
      {/* Hero Section */}
      <div className="bg-slate-900 text-white py-24 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1449824913935-59a10b8d2000?q=80&w=1200&auto=format&fit=crop')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/50 to-slate-900"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-black mb-6 tracking-tight">A Problemática <span className="text-blue-600">Urbana.</span></h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Entenda por que a falta de conexão entre cidadãos e governo é o maior obstáculo para o desenvolvimento das nossas cidades.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-20 relative z-10">
        <div className="space-y-32">
          
          {/* Seção 1: O Abismo da Comunicação */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
             <div className="space-y-8">
                <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest">
                  <ShieldAlert size={14} /> O Grande Desafio
                </div>
                <h2 className="text-4xl font-black text-slate-800 leading-tight tracking-tight">
                  Cidades que sofrem em <br /><span className="text-blue-600 underline decoration-wavy decoration-2 underline-offset-8">silêncio.</span>
                </h2>
                <div className="space-y-6 text-lg text-slate-600 leading-relaxed font-medium">
                  <p>
                    O maior problema urbano não é o buraco na rua ou a lâmpada queimada, mas a <span className="text-blue-600 font-bold">invisibilidade</span> desses problemas para quem tem o poder de resolvê-los.
                  </p>
                  <p>
                    Sem um canal direto, as demandas se perdem em burocracias, gerando frustração no cidadão e ineficiência no uso do recurso público.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-4">
                  <div className="bg-white p-6 rounded-3xl shadow-lg border border-slate-50">
                    <p className="text-3xl font-black text-blue-600 mb-1">72%</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Incerteza no Reporte</p>
                  </div>
                  <div className="bg-white p-6 rounded-3xl shadow-lg border border-slate-50">
                    <p className="text-3xl font-black text-blue-600 mb-1">154h</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Perdidas por Ano</p>
                  </div>
                </div>
             </div>

             <div className="relative">
                <div className="absolute inset-0 bg-blue-600/10 blur-[80px] rounded-full"></div>
                <div className="relative bg-white p-4 rounded-[4rem] shadow-2xl border border-slate-100 -rotate-2">
                   <img 
                      src="https://images.unsplash.com/photo-1516738901171-8eb4fc13bd20?q=80&w=1200&auto=format&fit=crop" 
                      alt="Cidade com desafios" 
                      className="rounded-[3.5rem] w-full h-[500px] object-cover"
                   />
                </div>
             </div>
          </section>

          {/* Seção 2: Desafios Recorrentes */}
          <section>
            <div className="text-center mb-16">
              <h2 className="text-3xl font-black text-slate-800 mb-4">Obstáculos Diários</h2>
              <p className="text-slate-500 font-medium max-w-xl mx-auto">Mapeamos as dores mais comuns que afetam a qualidade de vida nos bairros brasileiros.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                { icon: MapPin, title: 'Vias e Conservação', desc: 'Asfalto precário que compromete a segurança e gera custos de manutenção.', color: 'slate' },
                { icon: Zap, title: 'Iluminação Pública', desc: 'Pontos cegos que aumentam o risco de criminalidade noturna.', color: 'yellow' },
                { icon: Trash2, title: 'Acúmulo de Lixo', desc: 'Descarte irregular que gera focos de doenças e poluição visual.', color: 'green' },
                { icon: Accessibility, title: 'Acessibilidade', desc: 'Falta de rampas e calçadas que isolam cidadãos com mobilidade reduzida.', color: 'blue' },
                { icon: Droplets, title: 'Drenagem', desc: 'Sistemas de escoamento ineficientes que resultam em alagamentos.', color: 'cyan' },
                { icon: AlertTriangle, title: 'Riscos Geológicos', desc: 'Áreas de encosta sem o devido monitoramento preventivo.', color: 'red' }
              ].map((item, i) => (
                <div key={i} className="group bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-2xl transition-all duration-500 relative overflow-hidden">
                   <div className="bg-slate-50 text-slate-600 w-16 h-16 flex items-center justify-center rounded-2xl mb-8 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
                    <item.icon size={32} />
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">{item.title}</h3>
                  <p className="text-slate-500 font-medium leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Seção 3: CTA Final (Padronizado) */}
          <section className="text-center py-10">
            <h2 className="text-4xl font-black text-slate-800 mb-8">Quer fazer parte da <span className="text-blue-600 underline decoration-wavy decoration-2 underline-offset-8">mudança?</span></h2>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to={actionLink} className="bg-blue-600 text-white px-8 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 transition-all shadow-2xl shadow-blue-100 flex items-center justify-center gap-2">
                COMEÇAR AGORA <ArrowRight size={18} />
              </Link>
              <Link to="/parceiro" className="bg-white text-slate-800 border border-slate-200 px-8 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm flex items-center justify-center gap-2">
                SER PARCEIRO
              </Link>
            </div>
          </section>

        </div>
      </div>
    </Layout>
  );
}
