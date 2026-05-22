import { useState, useEffect } from 'react';
import {
  MapPin, AlertTriangle, CheckCircle, TrendingUp, Users,
  ArrowRight, MessageSquare, Shield, Zap, Award,
  Navigation, Search, Filter, Bell, Globe, Sparkles, Heart,
  Activity, Clock, BarChart3, ChevronRight, Target, Lightbulb, Play, X
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { useAuth } from '../contexts/AuthContext';
import { getAllReports, getAllBenefits } from '../services/storage';

// Import do vídeo local (movido para public para melhor carregamento)

export default function Home() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [showVideo, setShowVideo] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const r = await getAllReports();
        setReports(r ? r.slice(0, 5) : []);
      } catch (error) {
        console.error("Erro:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const actionLink = user ? `/dashboard/${user.role}` : '/login';

  return (
    <Layout>
      <div className="bg-white min-h-screen">

        {/* 🎬 Section 1: Cinematic Master Banner */}
        <section className="relative h-[90vh] min-h-[700px] overflow-hidden">
          {/* Image Background */}
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?q=80&w=2000&auto=format&fit=crop"
              className="w-full h-full object-cover"
              alt="Modern City Skyline"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-slate-900/60 via-slate-900/40 to-white"></div>
          </div>

          {/* Content Overlay */}
          <div className="relative z-10 h-full max-w-7xl mx-auto px-4 flex flex-col items-center justify-center text-center">

            <h1 className="text-6xl md:text-[110px] font-black text-white leading-[0.85] tracking-tighter mb-10 drop-shadow-2xl">
              Sua cidade, <br />
              <span className="text-blue-500">seu legado.</span>
            </h1>
            <p className="text-white/90 text-xl md:text-2xl font-medium max-w-2xl mx-auto leading-relaxed mb-12 drop-shadow-lg">
              A revolução na gestão urbana começa aqui. Reporte ocorrências, ganhe recompensas e transforme o futuro do seu bairro em tempo real.
            </p>
            <div className="flex flex-col sm:flex-row gap-6">
              <Link to={actionLink} className="bg-blue-600 text-white px-16 py-6 rounded-full font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all hover:scale-105 shadow-2xl shadow-blue-600/40 flex items-center gap-3">
                INICIAR AGORA <ArrowRight size={20} />
              </Link>
              <button
                onClick={() => setShowVideo(true)}
                className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-16 py-6 rounded-full font-black text-xs uppercase tracking-widest hover:bg-white/20 transition-all flex items-center gap-3 active:scale-95"
              >
                VER VÍDEO <Play size={20} fill="currentColor" />
              </button>
            </div>
          </div>

          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
            <div className="w-1 h-12 bg-gradient-to-b from-white to-transparent rounded-full"></div>
          </div>
        </section>

        {/* 📽️ Video Modal */}
        {showVideo && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-slate-900/95 backdrop-blur-xl animate-fade-in"
              onClick={() => setShowVideo(false)}
            ></div>
            <div className="relative w-full max-w-5xl aspect-video bg-black rounded-[3rem] overflow-hidden shadow-2xl animate-scale-in">
              <button
                onClick={() => setShowVideo(false)}
                className="absolute top-8 right-8 z-50 bg-white/10 hover:bg-white/20 text-white p-4 rounded-full backdrop-blur-md transition-all"
              >
                <X size={24} />
              </button>
              <video
                className="w-full h-full object-contain"
                controls
                autoPlay
              >
                <source src="/pitch.mp4" type="video/mp4" />
                Seu navegador não suporta a visualização de vídeos.
              </video>
            </div>
          </div>
        )}

        {/* 📊 Section 2: O Ecossistema (Padrão Institucional) */}
        <section className="py-32 px-4 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
              {[
                { title: 'Cidadania Ativa', desc: 'Identifique gargalos na sua rua e reporte diretamente aos órgãos responsáveis com geolocalização.', icon: MapPin, color: 'text-blue-600' },
                { title: 'Recompensas Reais', desc: 'Sua participação gera pontos que podem ser trocados por benefícios exclusivos em parceiros locais.', icon: Award, color: 'text-emerald-600' },
                { title: 'Gestão de Impacto', desc: 'Acompanhe métricas de transparência e veja a evolução das melhorias em tempo real no mapa.', icon: BarChart3, color: 'text-purple-600' }
              ].map((item, i) => (
                <div key={i} className="space-y-6 group">
                  <div className={`w-20 h-20 rounded-[2.5rem] bg-slate-50 flex items-center justify-center ${item.color} group-hover:bg-blue-600 group-hover:text-white transition-all duration-500`}>
                    <item.icon size={36} />
                  </div>
                  <h3 className="text-3xl font-black text-slate-900 tracking-tighter">{item.title}</h3>
                  <p className="text-slate-500 text-lg font-medium leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 🗺️ Section 3: Live Hub */}
        <section className="py-24 px-4">
          <div className="max-w-7xl mx-auto bg-slate-900 rounded-[5rem] overflow-hidden relative shadow-3xl">
            <div className="grid grid-cols-1 lg:grid-cols-2">
              <div className="p-16 lg:p-24 space-y-10 relative z-10">
                <div className="bg-blue-600/20 text-blue-500 w-fit px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-600/30">
                  Real-Time Monitoring
                </div>
                <h2 className="text-5xl font-black text-white tracking-tighter leading-tight">
                  Sua cidade <br /><span className="text-blue-500">monitorada 24/7.</span>
                </h2>
                <p className="text-slate-400 text-xl font-medium leading-relaxed">
                  Acesse o mapa interativo para ver todas as demandas da sua região e a taxa de resolução global. Transparência total na palma da sua mão.
                </p>
                <div className="flex gap-4">
                  <Link to="/mapa" className="bg-white text-slate-900 px-10 py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all">
                    IR PARA O MAPA
                  </Link>
                </div>
              </div>
              <div className="relative min-h-[500px] lg:min-h-full">
                <img src="https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?q=80&w=1200" className="absolute inset-0 w-full h-full object-cover opacity-50 grayscale" alt="Map View" />
                <div className="absolute inset-0 bg-gradient-to-l from-slate-900 via-transparent to-transparent"></div>
              </div>
            </div>
          </div>
        </section>

        {/* 🎬 Section 4: Seja Parte da Mudança */}
        <section className="py-40 px-4 text-center bg-white relative overflow-hidden">
          <div className="max-w-4xl mx-auto space-y-12 relative z-10">
            <h2 className="text-6xl md:text-[110px] font-black text-slate-900 tracking-tighter leading-none mb-8">
              O futuro não <br /><span className="text-blue-600">espera.</span>
            </h2>
            <p className="text-slate-500 text-xl font-medium leading-relaxed max-w-2xl mx-auto">
              Junte-se a milhares de cidadãos que já estão redefinindo o conceito de cidade inteligente no Brasil.
            </p>
            <div className="flex flex-col sm:flex-row gap-8 justify-center pt-10">
              <Link to={actionLink} className="bg-slate-900 text-white px-16 py-6 rounded-full font-black text-xs uppercase tracking-widest hover:bg-blue-600 transition-all hover:scale-105 shadow-2xl">
                CRIAR MINHA CONTA
              </Link>
              <Link to="/quem-somos" className="bg-white text-slate-900 border border-slate-200 px-16 py-6 rounded-full font-black text-xs uppercase tracking-widest hover:border-blue-600 transition-all">
                CONHECER O PROJETO
              </Link>
            </div>
          </div>
          <div className="absolute -bottom-20 -left-20 text-[20vw] font-black text-slate-50 select-none -z-0">CONECTA</div>
        </section>

      </div>
    </Layout>
  );
}
