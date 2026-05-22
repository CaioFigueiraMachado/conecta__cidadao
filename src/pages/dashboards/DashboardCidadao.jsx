import { useState, useEffect, useRef } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { CheckCircle, Clock, MapPin, AlertTriangle, Star, Plus, X, Send, Loader2, Settings, Award, RefreshCw } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getReportsByUser, addReport, subscribeToReports, getCategories, getSystemSettings } from '../../services/storage';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import Swal from 'sweetalert2';

// Corrige ícones do Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export default function DashboardCidadao() {
  const { user } = useAuth();
  const [ocorrencias, setOcorrencias] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [categories, setCategories] = useState([]);
  const [isMaintenance, setIsMaintenance] = useState(false);
  const modalRef = useRef(null);
  const [form, setForm] = useState({
    titulo: '',
    categoria: '',
    local: '',
    urgencia: 'Média',
    descricao: '',
    lat: -23.5505,
    lng: -46.6333
  });

  // Componente para capturar clique no mapa
  function LocationMarker() {
    const map = useMapEvents({
      click(e) {
        setForm(prev => ({ ...prev, lat: e.latlng.lat, lng: e.latlng.lng }));
      },
    });

    useEffect(() => {
      if (form.lat && form.lng) {
        map.setView([form.lat, form.lng], 15);
      }
    }, [form.lat, form.lng, map]);

    return form.lat ? <Marker position={[form.lat, form.lng]} /> : null;
  }

  const handleSearchAddress = async () => {
    if (!form.local) return;
    try {
      const resp = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(form.local)}`);
      const data = await resp.json();
      if (data && data.length > 0) {
        setForm(prev => ({ ...prev, lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }));
      }
    } catch (e) {
      console.error("Erro na busca de endereço:", e);
    }
  };

  const loadData = async () => {
    if (user?.id) {
      const [reportsData, catsData, settings] = await Promise.all([
        getReportsByUser(user.id),
        getCategories(),
        getSystemSettings()
      ]);
      setOcorrencias(reportsData);
      setCategories(catsData);
      setIsMaintenance(settings?.maintenance_mode || false);
      if (catsData.length > 0) {
        setForm(prev => ({ ...prev, categoria: catsData[0].name }));
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
    const unsub = subscribeToReports(loadData);
    return unsub;
  }, [user?.id]);

  const pontos = user?.pontos || 0;
  const nivelInfo = pontos < 100 ? { label: 'Iniciante', next: 100 } :
    pontos < 300 ? { label: 'Fiscal da Cidade', next: 300 } :
      { label: 'Guardião Urbano', next: 600 };

  const handleReport = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await addReport({
        ...form,
        userId: user.id,
        lat: -23.5505 + (Math.random() - 0.5) * 0.05,
        lng: -46.6333 + (Math.random() - 0.5) * 0.05
      });

      setShowModal(false);
      setForm({ 
        titulo: '', 
        categoria: categories[0]?.name || '', 
        local: '', 
        urgencia: 'Média', 
        descricao: '',
        lat: -23.5505,
        lng: -46.6333
      });

      Swal.fire({
        icon: 'success',
        title: 'Reporte Enviado!',
        text: 'Sua contribuição foi registrada com sucesso. Redirecionando para o mapa...',
        confirmButtonColor: '#2563eb',
        timer: 2000,
        showConfirmButton: false
      });

      setTimeout(() => navigate('/mapa'), 2000);
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Erro ao enviar',
        text: 'Não foi possível registrar sua ocorrência.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout 
      title="Painel do Cidadão"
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
      <div className="flex flex-col gap-8">

        {/* Welcome & Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          <div className="lg:col-span-2 bg-white p-6 sm:p-10 rounded-3xl sm:rounded-[3rem] shadow-sm border border-slate-100 flex flex-col justify-between">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-800 mb-2">Olá, {user?.name?.split(' ')[0]}! </h2>
              <p className="text-slate-500 font-medium mb-6 sm:mb-8 text-sm sm:text-base">Sua voz transforma nossa cidade. Continue reportando para melhorar sua região.</p>
            </div>
            <div className="grid grid-cols-3 gap-3 sm:gap-6">
              {[
                { label: 'Ocorrências', value: ocorrencias.length, color: 'orange', icon: AlertTriangle },
                { label: 'Resolvidas', value: ocorrencias.filter(o => o.status === 'Resolvido').length, color: 'green', icon: CheckCircle },
                { label: 'Pontos', value: pontos, color: 'blue', icon: Star },
              ].map((stat, i) => (
                <div key={i} className="bg-slate-50 p-3 sm:p-5 rounded-2xl sm:rounded-[2rem] border border-slate-100">
                  <div className="flex items-center gap-1.5 sm:gap-2 mb-1 sm:mb-2">
                    <stat.icon size={12} className={`text-${stat.color}-500`} />
                    <span className="text-[8px] sm:text-[10px] font-black uppercase tracking-widest text-slate-400 leading-tight">{stat.label}</span>
                  </div>
                  <span className="text-2xl sm:text-3xl font-black text-slate-800">{stat.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Gamification Card */}
          <div className="bg-gradient-to-br from-blue-600 to-blue-800 p-6 sm:p-8 rounded-3xl sm:rounded-[3rem] shadow-xl text-white relative overflow-hidden group">
            <div className="absolute top-0 right-0 -mr-8 -mt-8 text-white/10 group-hover:scale-[1.02] transition-transform duration-1000">
              <Star size={140} fill="currentColor" />
            </div>
            <div className="relative z-10">
              <p className="text-xs font-black uppercase tracking-widest text-blue-200 mb-1">Status Atual</p>
              <h3 className="text-2xl sm:text-3xl font-black mb-4 sm:mb-6 tracking-tight">{nivelInfo.label}</h3>

              <div className="space-y-2 mb-6 sm:mb-8">
                <div className="flex justify-between text-xs font-black uppercase tracking-widest text-blue-100">
                  <span>{pontos} pts</span>
                  <span>Meta: {nivelInfo.next} pts</span>
                </div>
                <div className="w-full bg-blue-900/40 rounded-full h-2.5 sm:h-3 shadow-inner">
                  <div
                    className="bg-yellow-400 h-full rounded-full transition-all duration-1000 shadow-[0_0_15px_rgba(250,204,21,0.5)]"
                    style={{ width: `${Math.min((pontos / nivelInfo.next) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>

              <button
                onClick={() => !isMaintenance && setShowModal(true)}
                disabled={isMaintenance}
                className={`w-full font-black py-2.5 sm:py-3 rounded-xl sm:rounded-2xl transition-all shadow-lg active:scale-95 text-sm ${
                  isMaintenance ? 'bg-slate-300 text-slate-500 cursor-not-allowed' : 'bg-white text-blue-600 hover:bg-blue-50'
                }`}
              >
                {isMaintenance ? '⚠️ Sistema em Manutenção' : '+ Reportar e Ganhar Pontos'}
              </button>
            </div>
          </div>
        </div>

        {/* Recent History */}
        <div className="bg-white rounded-3xl sm:rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-5 sm:p-8 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-base sm:text-xl font-black text-slate-800">Meu Histórico Recente</h3>
          </div>
          <div className="divide-y divide-slate-50">
            {loading ? (
              <div className="p-12 sm:p-20 text-center">
                <Loader2 size={28} className="animate-spin mx-auto text-slate-300" />
              </div>
            ) : ocorrencias.length === 0 ? (
              <div className="p-12 sm:p-20 text-center">
                <AlertTriangle size={40} className="mx-auto mb-4 text-slate-200" />
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Nenhum registro encontrado</p>
                <button onClick={() => setShowModal(true)} className="mt-4 text-blue-600 font-black text-sm hover:underline">Fazer meu primeiro reporte</button>
              </div>
            ) : [...ocorrencias].reverse().slice(0, 5).map(oc => (
              <div key={oc.id} className="p-5 sm:p-8 hover:bg-slate-50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group">
                <div className="flex gap-4 sm:gap-6">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm ${
                    oc.status === 'Resolvido' ? 'bg-green-100 text-green-600' :
                    oc.status === 'Em andamento' ? 'bg-purple-100 text-purple-600' : 'bg-orange-100 text-orange-600'
                  }`}>
                    {oc.status === 'Resolvido' ? <CheckCircle size={20} /> : oc.status === 'Em andamento' ? <Clock size={20} /> : <AlertTriangle size={20} />}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-black text-slate-800 text-base sm:text-lg mb-0.5 group-hover:text-blue-600 transition-colors truncate">{oc.titulo}</h4>
                    <p className="text-xs text-slate-500 font-medium flex items-center gap-1.5 truncate">
                      <MapPin size={12} className="text-slate-300 flex-shrink-0" /> {oc.local}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 justify-between sm:justify-end">
                  <span className={`px-3 py-1.5 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-widest border ${
                    oc.status === 'Resolvido' ? 'bg-green-50 text-green-600 border-green-100' :
                    oc.status === 'Em andamento' ? 'bg-purple-50 text-purple-600 border-purple-100' : 'bg-orange-50 text-orange-600 border-orange-100'
                  }`}>{oc.status}</span>
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest hidden sm:block">{oc.data}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Report Modal */}
      {showModal && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
        >
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in slide-in-from-bottom-8 duration-500 border border-white/20">
            <div className="p-6 bg-slate-900 text-white flex justify-between items-center relative">
              <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-blue-600/20 to-transparent pointer-events-none"></div>
              <div className="relative z-10">
                <h3 className="text-xl font-black tracking-tight">Nova Ocorrência</h3>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Sua voz transforma a cidade</p>
              </div>
              <button onClick={() => setShowModal(false)} className="relative z-10 p-2 hover:bg-white/10 rounded-full transition-colors"><X size={20} /></button>
            </div>

            <form onSubmit={handleReport} className="p-8 space-y-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">O que aconteceu?</label>
                <input
                  required
                  value={form.titulo}
                  onChange={e => setForm({ ...form, titulo: e.target.value })}
                  placeholder="Descreva brevemente..."
                  className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 font-bold text-xs outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Categoria</label>
                  <select
                    value={form.categoria}
                    onChange={e => setForm({ ...form, categoria: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 font-bold text-xs outline-none appearance-none cursor-pointer"
                  >
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.name}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Urgência</label>
                  <select
                    value={form.urgencia}
                    onChange={e => setForm({ ...form, urgencia: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 font-bold text-xs outline-none appearance-none cursor-pointer"
                  >
                    <option>Alta</option>
                    <option>Média</option>
                    <option>Baixa</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Localização</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                    <input
                      required
                      value={form.local}
                      onChange={e => setForm({ ...form, local: e.target.value })}
                      onBlur={handleSearchAddress}
                      placeholder="Endereço ou Local"
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 font-bold text-xs outline-none transition-all"
                    />
                  </div>
                  <button 
                    type="button"
                    onClick={handleSearchAddress}
                    className="px-4 bg-slate-900 text-white rounded-2xl font-black text-[9px] uppercase tracking-widest hover:bg-blue-600 transition-all active:scale-95"
                  >
                    Buscar
                  </button>
                </div>
                
                <div className="h-32 rounded-2xl overflow-hidden border border-slate-100 shadow-inner relative z-0 mt-3 group">
                  <MapContainer center={[form.lat, form.lng]} zoom={13} style={{ height: '100%', width: '100%' }}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <LocationMarker />
                  </MapContainer>
                  <div className="absolute bottom-2 left-2 right-2 bg-white/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-100 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-[8px] font-black text-slate-500 uppercase tracking-tighter text-center">Clique no mapa para marcar o local exato</p>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Detalhes (Opcional)</label>
                <textarea
                  rows="2"
                  value={form.descricao}
                  onChange={e => setForm({ ...form, descricao: e.target.value })}
                  placeholder="Como podemos identificar o problema?"
                  className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 font-bold text-xs outline-none resize-none transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-blue-600 text-white font-black py-4 rounded-[1.5rem] shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all flex items-center justify-center gap-3 disabled:opacity-70 active:scale-[0.98]"
              >
                {submitting ? <Loader2 className="animate-spin" size={18} /> : <Send size={16} />}
                <span className="text-[11px] uppercase tracking-widest">{submitting ? 'ENVIANDO...' : 'ENVIAR REPORTE'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Action Button — reposicionado para não sobrepor nav mobile */}
      {!showModal && (
        <button
          onClick={() => !isMaintenance && setShowModal(true)}
          disabled={isMaintenance}
          className={`fixed bottom-6 right-6 sm:bottom-10 sm:right-10 z-50 w-14 h-14 sm:w-16 sm:h-16 rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-[1.05] active:scale-95 border-4 border-white ${
            isMaintenance ? 'bg-slate-400 text-slate-200 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {isMaintenance ? <Settings size={26} className="animate-spin" /> : <Plus size={26} />}
        </button>
      )}
    </DashboardLayout>
  );
}
