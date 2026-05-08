import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, ZoomControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Layout from '../components/Layout';
import { getAllReports, subscribeToReports } from '../services/storage';
import { Search, Filter, AlertTriangle, CheckCircle2, Clock, MapPin } from 'lucide-react';

// Fix para ícones do Leaflet
const customIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/684/684908.png',
  iconSize: [35, 35],
  iconAnchor: [17, 35],
  popupAnchor: [0, -35],
});

// Ícones coloridos por status
const getIcon = (status) => {
  const color = status === 'Resolvido' ? '#22c55e' : status === 'Em andamento' ? '#eab308' : '#ef4444';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3" fill="white"/></svg>`;
  return L.divIcon({
    className: 'custom-leaflet-icon',
    html: `<div style="width: 36px; height: 36px; filter: drop-shadow(0 8px 8px rgba(0,0,0,0.2)); transform: translate(-18px, -36px); hover:scale-110 transition-transform cursor-pointer">${svg}</div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    popupAnchor: [0, -36],
  });
};

// Componente para atualizar o mapa quando há novos relatórios
function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => { 
    if (center) map.setView(center, map.getZoom()); 
  }, [center, map]);
  return null;
}

export default function MapaPublico() {
  const [reports, setReports] = useState([]);
  const [mapCenter, setMapCenter] = useState([-23.5505, -46.6333]);
  const [filtroStatus, setFiltroStatus] = useState('Todos');
  const [searchTerm, setSearchTerm] = useState('');

  const loadData = async () => {
    const data = await getAllReports();
    setReports(data);
  };

  useEffect(() => {
    loadData();
    const unsub = subscribeToReports(loadData);
    return unsub;
  }, []);

  const pendentes = reports.filter(r => r.status === 'Pendente').length;
  const andamento = reports.filter(r => r.status === 'Em andamento').length;
  const resolvidos = reports.filter(r => r.status === 'Resolvido').length;

  const filtrados = reports.filter(r => {
    // Só mostra se estiver aprovado
    if (r.is_approved === false) return false;

    const matchesStatus = filtroStatus === 'Todos' || r.status === filtroStatus;
    const matchesSearch = r.titulo.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          r.local.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <Layout hideFooter>
      <div className="relative h-full overflow-hidden flex flex-col md:flex-row">
        
        {/* Sidebar Panel - Glassmorphism style */}
        <div className="w-full md:w-96 bg-white/90 backdrop-blur-xl border-r border-slate-200 z-[1000] flex flex-col shadow-2xl relative overflow-hidden">
          <div className="p-8 border-b border-slate-100">
            <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-2">Monitoramento</h1>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">Ocorrências em Tempo Real</p>
          </div>

          <div className="p-6 space-y-6 flex-1 overflow-y-auto custom-scrollbar">
            {/* Search */}
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-all" size={18} />
              <input
                type="text"
                placeholder="Pesquisar problema ou local..."
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all text-sm font-bold placeholder:text-slate-300"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Filter Chips */}
            <div className="space-y-4">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Filtrar por Status</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: `Todos`, value: 'Todos', color: 'bg-slate-800 text-white', count: reports.length },
                  { label: `Pendentes`, value: 'Pendente', color: 'bg-red-500 text-white', count: pendentes },
                  { label: `Execução`, value: 'Em andamento', color: 'bg-orange-500 text-white', count: andamento },
                  { label: `Resolvidos`, value: 'Resolvido', color: 'bg-green-500 text-white', count: resolvidos },
                ].map(f => (
                  <button 
                    key={f.value} 
                    onClick={() => setFiltroStatus(f.value)}
                    className={`flex items-center justify-between px-4 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                      filtroStatus === f.value 
                        ? `${f.color} border-transparent shadow-xl shadow-slate-200 scale-[1.02]` 
                        : 'bg-white text-slate-400 border-slate-100 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {f.label}
                    <span className={`ml-2 px-2 py-0.5 rounded-lg text-[9px] ${filtroStatus === f.value ? 'bg-white/20' : 'bg-slate-100'}`}>
                      {f.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* List Preview */}
            <div className="space-y-4 pt-6 border-t border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Resultados ({filtrados.length})</p>
              {filtrados.length === 0 ? (
                <div className="py-16 text-center opacity-30">
                  <AlertTriangle size={32} className="mx-auto mb-3" />
                  <p className="text-[10px] font-black uppercase tracking-wider">Nenhum resultado</p>
                </div>
              ) : (
                filtrados.slice(0, 15).map(r => (
                  <div 
                    key={r.id} 
                    onClick={() => setMapCenter([r.lat, r.lng])}
                    className="p-5 rounded-2xl border border-slate-100 hover:border-blue-500 hover:bg-blue-50/50 transition-all cursor-pointer group bg-white shadow-sm"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[9px] font-black text-slate-300 uppercase tracking-tighter">Protocolo #{r.id.toString().slice(-6)}</span>
                      <span className={`w-2 h-2 rounded-full ${
                        r.status === 'Resolvido' ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 
                        r.status === 'Em andamento' ? 'bg-orange-500 shadow-[0_0_8px_#f97316]' : 'bg-red-500 shadow-[0_0_8px_#ef4444]'
                      }`}></span>
                    </div>
                    <h4 className="text-sm font-black text-slate-800 group-hover:text-blue-600 transition-colors truncate mb-1">{r.titulo}</h4>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-tight">
                      <MapPin size={12} className="text-blue-400" /> {r.local}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Map Container */}
        <div className="flex-1 relative bg-slate-50">
          <MapContainer 
            center={mapCenter} 
            zoom={13} 
            scrollWheelZoom={true} 
            style={{ height: '100%', width: '100%', zIndex: 0 }}
            zoomControl={false}
          >
            <MapUpdater center={mapCenter} />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            />
            <ZoomControl position="bottomright" />
            {filtrados.map(r => (
              <Marker key={r.id} position={[r.lat, r.lng]} icon={getIcon(r.status)}>
                <Popup className="custom-popup">
                  <div className="min-w-[220px] p-2">
                    <div className="flex justify-between items-center mb-3">
                      <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                        r.status === 'Resolvido' ? 'bg-green-50 text-green-700 border-green-100' : 
                        r.status === 'Em andamento' ? 'bg-orange-50 text-orange-700 border-orange-100' : 'bg-red-50 text-red-700 border-red-100'
                      }`}>{r.status}</span>
                      <span className="text-[9px] font-bold text-slate-300">{r.data}</span>
                    </div>
                    <h4 className="font-black text-slate-800 text-sm mb-1 leading-tight">{r.titulo}</h4>
                    <p className="text-[10px] text-slate-400 mb-3 font-bold uppercase tracking-tight flex items-center gap-1">
                      <MapPin size={10} /> {r.local}
                    </p>
                    {r.descricao && (
                      <div className="bg-slate-50 p-3 rounded-xl mb-3 border border-slate-100">
                        <p className="text-[11px] text-slate-600 italic font-medium leading-relaxed">"{r.descricao}"</p>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <div className="px-2 py-1 bg-blue-50 text-blue-600 rounded-lg text-[9px] font-black uppercase tracking-widest">{r.categoria}</div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>

          {/* Floating Legend */}
          <div className="absolute bottom-10 left-10 z-[1000] hidden md:block">
            <div className="bg-white/80 backdrop-blur-md p-6 rounded-[2rem] border border-white shadow-2xl space-y-4">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 text-center">Legenda do Mapa</p>
              <div className="flex gap-4">
                <div className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-white shadow-sm border border-slate-50">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_#ef4444]"></span>
                  <span className="text-[10px] font-black uppercase text-slate-600">Pendente</span>
                </div>
                <div className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-white shadow-sm border border-slate-50">
                  <span className="w-2.5 h-2.5 rounded-full bg-orange-500 shadow-[0_0_8px_#f97316]"></span>
                  <span className="text-[10px] font-black uppercase text-slate-600">Em Execução</span>
                </div>
                <div className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-white shadow-sm border border-slate-50">
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]"></span>
                  <span className="text-[10px] font-black uppercase text-slate-600">Resolvido</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
