import Layout from '../components/Layout';
import { Info, Target, Eye, Heart, Shield, Award, Users, CheckCircle2, Zap, ArrowRight, TrendingUp, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function QuemSomos() {
  const { user } = useAuth();
  return (
    <Layout>
      {/* Hero Section */}
      <div className="bg-slate-900 text-white py-24 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=1200&auto=format&fit=crop')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/50 to-slate-900"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-black mb-6 tracking-tight">Sobre o <span className="text-blue-500">Conecta Cidadão.</span></h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Unindo tecnologia, cidadania e gestão pública para transformar o futuro das cidades brasileiras.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-20 relative z-10">
        <div className="space-y-32">
          
          {/* Seção 1: Nossa Essência (Grid com Imagem Mental) */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest">
                <Globe size={14} /> Nossa Essência
              </div>
              <h2 className="text-4xl font-black text-slate-800 leading-tight tracking-tight">
                Mais que uma plataforma, <br />um <span className="text-blue-600">movimento cívico.</span>
              </h2>
              <div className="space-y-6 text-lg text-slate-600 leading-relaxed font-medium">
                <p>
                  O Conecta Cidadão não nasceu apenas como um software, mas como uma resposta à distância crescente entre a população e os centros de decisão urbana.
                </p>
                <p>
                  Acreditamos que a melhoria da cidade não é responsabilidade de um único órgão, mas o resultado de uma <span className="text-blue-600 font-bold">inteligência coletiva</span> onde cada cidadão é um sensor e cada prefeitura é um hub de soluções.
                </p>
              </div>
              <div className="flex gap-4 pt-4">
                <div className="bg-white p-6 rounded-3xl shadow-lg border border-slate-50 flex-1">
                   <p className="text-3xl font-black text-blue-600 mb-1">92%</p>
                   <p className="text-xs font-bold text-slate-400 uppercase">Resolução Média</p>
                </div>
                <div className="bg-white p-6 rounded-3xl shadow-lg border border-slate-50 flex-1">
                   <p className="text-3xl font-black text-blue-600 mb-1">+50k</p>
                   <p className="text-xs font-bold text-slate-400 uppercase">Impactados</p>
                </div>
              </div>
            </div>
            
            <div className="relative">
              <div className="absolute inset-0 bg-blue-600/10 blur-[80px] rounded-full"></div>
              <div className="relative bg-white p-4 rounded-[4rem] shadow-2xl border border-slate-100 rotate-2">
                 <img 
                    src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1200&auto=format&fit=crop" 
                    alt="Equipe colaborativa" 
                    className="rounded-[3.5rem] w-full h-[500px] object-cover"
                 />
                 <div className="absolute -bottom-8 -left-8 bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-2xl max-w-xs -rotate-2">
                    <p className="text-sm font-medium italic">"A tecnologia só faz sentido quando serve para aproximar as pessoas e resolver dores reais."</p>
                    <p className="mt-4 font-black text-blue-400 uppercase text-[10px]">Equipe Conecta Cidadão</p>
                 </div>
              </div>
            </div>
          </section>

          {/* Seção 2: DNA (Cards de Impacto) */}
          <section>
            <div className="text-center mb-16">
              <h2 className="text-3xl font-black text-slate-800 mb-4">Nosso DNA</h2>
              <p className="text-slate-500 font-medium max-w-xl mx-auto">Os pilares que sustentam nossa jornada para construir cidades mais inteligentes e humanas.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { icon: Target, title: 'Missão', desc: 'Democratizar a gestão urbana através de dados georreferenciados e participação ativa.', color: 'blue' },
                { icon: Eye, title: 'Visão', desc: 'Ser a espinha dorsal das smart cities no Brasil, conectando 100% dos municípios.', color: 'purple' },
                { icon: Heart, title: 'Valores', desc: 'Transparência radical, empatia social, inovação cívica e foco em resultados reais.', color: 'pink' }
              ].map((p, i) => (
                <div key={i} className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-2xl transition-all duration-500 group">
                  <div className={`w-16 h-16 rounded-2xl bg-${p.color}-50 text-${p.color}-600 flex items-center justify-center mb-8 group-hover:bg-${p.color}-600 group-hover:text-white transition-all duration-500`}>
                    <p.icon size={32} />
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 mb-4">{p.title}</h3>
                  <p className="text-slate-500 font-medium leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Seção 3: Diferenciais (Escuro) */}
          <section className="bg-slate-900 rounded-[4rem] p-12 md:p-20 text-white relative overflow-hidden">
            <div className="absolute left-0 top-0 w-96 h-96 bg-blue-600/10 blur-[120px]"></div>
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
               <div className="space-y-8">
                  <h2 className="text-4xl font-black leading-tight">Por que o <br /><span className="text-blue-500">Conecta Cidadão?</span></h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {[
                      { icon: Shield, title: 'Segurança', desc: 'Denúncias anônimas e verificadas.' },
                      { icon: Zap, title: 'Agilidade', desc: 'Protocolo direto no órgão responsável.' },
                      { icon: Users, title: 'Comunidade', desc: 'Ranking de cidadãos e recompensas.' },
                      { icon: Award, title: 'Transparência', desc: 'Acompanhamento total via mapa.' }
                    ].map((item, i) => (
                      <div key={i} className="flex gap-4 group">
                        <div className="bg-white/5 p-3 rounded-2xl group-hover:bg-blue-600 transition-colors">
                          <item.icon size={20} />
                        </div>
                        <div>
                          <h4 className="font-bold text-blue-400 text-sm mb-1">{item.title}</h4>
                          <p className="text-[10px] text-slate-400 font-medium uppercase leading-tight">{item.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
               </div>

               <div className="bg-white/5 backdrop-blur-md border border-white/10 p-10 rounded-[3rem] space-y-8">
                  <h4 className="text-xs font-black uppercase tracking-widest text-blue-400">Eficiência na Prática</h4>
                  <div className="space-y-6">
                    <div>
                      <div className="flex justify-between mb-2 text-xs font-bold"><span>Satisfação do Cidadão</span><span>96%</span></div>
                      <div className="w-full bg-white/10 h-1.5 rounded-full"><div className="bg-green-500 h-1.5 rounded-full w-[96%]"></div></div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-2 text-xs font-bold"><span>Engajamento do Parceiro</span><span>88%</span></div>
                      <div className="w-full bg-white/10 h-1.5 rounded-full"><div className="bg-blue-500 h-1.5 rounded-full w-[88%]"></div></div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-2 text-xs font-bold"><span>Redução de Burocracia</span><span>45%</span></div>
                      <div className="w-full bg-white/10 h-1.5 rounded-full"><div className="bg-orange-500 h-1.5 rounded-full w-[45%]"></div></div>
                    </div>
                  </div>
               </div>
            </div>
          </section>

          {/* Seção 4: CTA */}
          <section className="text-center py-10">
            <h2 className="text-4xl font-black text-slate-800 mb-8">Quer fazer parte da <span className="text-blue-600 underline decoration-wavy decoration-2 underline-offset-8">mudança?</span></h2>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to={user ? `/dashboard/${user.role}` : '/login'} className="bg-blue-600 text-white px-8 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 transition-all shadow-2xl shadow-blue-100 flex items-center justify-center gap-2">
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
