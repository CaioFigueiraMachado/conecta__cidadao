import { useState, useEffect, useRef } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { getAllReports, updateReportStatus, addMessage, getMessagesByReport, subscribeToReports, subscribeToMessages } from '../../services/storage';
import { Search, MapPin, Calendar, Clock, CheckCircle2, AlertTriangle, ChevronRight, User, Send, X, RefreshCw } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import Swal from 'sweetalert2';

export default function Demandas() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOc, setSelectedOc] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const messagesEndRef = useRef(null);

  const loadReports = async () => {
    const data = await getAllReports();
    setReports(data);
    setLoading(false);
  };

  useEffect(() => {
    loadReports();
    // Realtime: atualiza lista quando qualquer ocorrência mudar
    const unsub = subscribeToReports(loadReports);
    return unsub;
  }, []);

  const loadMessages = async (ocId) => {
    const data = await getMessagesByReport(ocId);
    setMessages(data);
  };

  useEffect(() => {
    if (!selectedOc) return;
    loadMessages(selectedOc.id);
    // Realtime: novas mensagens aparecem em tempo real
    const unsub = subscribeToMessages(selectedOc.id, () => loadMessages(selectedOc.id));
    return unsub;
  }, [selectedOc]);

  // Rola até o final ao receber ou enviar mensagens
  useEffect(() => {
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleStatusChange = async (id, newStatus) => {
    const { pointsAwarded } = await updateReportStatus(id, newStatus);
    await loadReports();
    if (pointsAwarded) {
      Swal.fire({
        icon: 'success',
        title: 'Ocorrência Validada',
        text: 'Sucesso! 50 pontos foram creditados ao cidadão.',
        confirmButtonColor: '#22c55e'
      });
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    const textToSend = newMessage;
    setNewMessage('');
    
    await addMessage(selectedOc.id, {
      senderId: user.id,
      senderName: 'Órgão Público',
      text: textToSend,
      role: user.role
    });
    await loadMessages(selectedOc.id);
  };

  const columns = [
    { id: 'Pendente', title: 'Fila de Entrada', icon: AlertTriangle, color: 'text-orange-600', bg: 'bg-orange-50' },
    { id: 'Em andamento', title: 'Em Execução', icon: Clock, color: 'text-purple-600', bg: 'bg-purple-50' },
    { id: 'Resolvido', title: 'Concluído', icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' }
  ];

  const filteredReports = reports.filter(r =>
    r.titulo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.local?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout 
      title="Gestão de Fluxo"
      headerAction={
        <button 
          onClick={loadReports} 
          disabled={loading}
          className="p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-500 transition-all active:scale-90 disabled:opacity-50 flex items-center gap-2 group"
          title="Sincronizar Dados"
        >
          <RefreshCw size={16} className={`${loading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
          <span className="text-[10px] font-black uppercase tracking-widest hidden sm:block">Atualizar</span>
        </button>
      }
    >
      <div className="flex flex-col h-full gap-4 sm:gap-8">
        <div className="bg-white p-4 sm:p-6 rounded-3xl sm:rounded-[3rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 flex items-center max-w-xl group focus-within:border-blue-300 transition-all">
          <Search className="text-slate-400 ml-2" size={20} />
          <input
            type="text"
            placeholder="Pesquisar por protocolo ou endereço..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-3 sm:pl-4 pr-4 py-2 bg-transparent border-none focus:ring-0 font-bold text-sm text-slate-700 placeholder:text-slate-300 outline-none"
          />
        </div>

        <div className="flex flex-col lg:flex-row gap-6 sm:gap-8 h-full min-h-[500px] lg:min-h-[700px] overflow-x-auto pb-8">
          {columns.map(col => (
            <div key={col.id} className="flex-1 min-w-[280px] sm:min-w-[350px] bg-slate-50/80 rounded-3xl sm:rounded-[3rem] border border-slate-100 flex flex-col p-3 sm:p-4 shadow-inner">
              <div className="p-4 sm:p-6 flex items-center justify-between mb-4 bg-white/50 rounded-full border border-white backdrop-blur-md">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className={`p-2 sm:p-3 rounded-2xl ${col.bg} ${col.color} shadow-sm`}>
                    <col.icon size={18} className="sm:w-[22px] sm:h-[22px]" />
                  </div>
                  <h3 className="font-black text-slate-800 tracking-tight text-sm sm:text-lg">{col.title}</h3>
                </div>
                <span className="bg-white px-3 py-1 sm:px-4 sm:py-1.5 rounded-full text-[10px] sm:text-xs font-black text-slate-400 border border-slate-50 shadow-sm">
                  {filteredReports.filter(r => r.status === col.id).length}
                </span>
              </div>

              <div className="flex-1 space-y-4 sm:space-y-6 overflow-y-auto px-1 sm:px-2 custom-scrollbar">
                {loading ? (
                  <div className="py-10 text-center">
                    <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-400 rounded-full animate-spin mx-auto mb-3"></div>
                    <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest">Carregando...</p>
                  </div>
                ) : filteredReports.filter(r => r.status === col.id).length === 0 ? (
                  <p className="text-center text-[10px] sm:text-xs font-bold text-slate-300 py-10 uppercase tracking-widest">Nenhuma demanda</p>
                ) : filteredReports.filter(r => r.status === col.id).map(r => (
                  <div key={r.id} className="bg-white p-6 sm:p-8 rounded-3xl sm:rounded-[3rem] shadow-sm border border-slate-100 hover:shadow-2xl hover:-translate-y-1 hover:border-blue-100 transition-all duration-300 group cursor-pointer relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 sm:w-20 sm:h-20 bg-blue-500/5 blur-2xl rounded-full"></div>
                    <div className="relative z-10">
                      <div className="flex justify-between items-start mb-4 sm:mb-6">
                        <span className={`text-[9px] sm:text-[10px] font-black uppercase px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full border ${r.urgencia === 'Alta' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                          Urgência {r.urgencia}
                        </span>
                        <p className="text-[9px] sm:text-[10px] font-black text-slate-200 uppercase tracking-widest">#{String(r.id).slice(-4)}</p>
                      </div>
                      <h4 className="text-base sm:text-xl font-black text-slate-800 mb-4 sm:mb-6 line-clamp-2 leading-tight group-hover:text-blue-600 transition-colors">{r.titulo}</h4>
                      <div className="space-y-2 sm:space-y-3 mb-6 sm:mb-8">
                        <div className="flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs font-bold text-slate-400">
                          <MapPin size={14} className="text-blue-500 flex-shrink-0" /> <span className="truncate">{r.local}</span>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs font-bold text-slate-400">
                          <Calendar size={14} className="flex-shrink-0" /> <span>{r.data}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-4 sm:pt-6 border-t border-slate-50">
                        <button
                          onClick={(e) => { e.stopPropagation(); setSelectedOc(r); }}
                          className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-600 hover:bg-blue-700 rounded-full border-2 border-white flex items-center justify-center text-white shadow-lg transition-all active:scale-90"
                          title="Abrir Chat com Cidadão"
                        >
                          <User size={16} className="sm:w-[18px] sm:h-[18px]" />
                        </button>
                        <div className="flex gap-2">
                          {r.status === 'Pendente' && (
                            <button
                              onClick={(e) => { e.stopPropagation(); handleStatusChange(r.id, 'Em andamento'); }}
                              className="px-4 py-2 sm:px-6 sm:py-2.5 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-xl sm:rounded-2xl transition-all shadow-sm flex items-center gap-1.5 sm:gap-2 font-black text-[9px] sm:text-[10px] uppercase tracking-widest group/btn"
                              title="Iniciar Execução"
                            >
                              Executar <ChevronRight size={12} className="group-hover/btn:translate-x-1 transition-transform sm:w-[14px] sm:h-[14px]" />
                            </button>
                          )}
                          {r.status === 'Em andamento' && (
                            <button
                              onClick={(e) => { e.stopPropagation(); handleStatusChange(r.id, 'Resolvido'); }}
                              className="px-4 py-2 sm:px-6 sm:py-2.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-xl sm:rounded-2xl transition-all shadow-sm flex items-center gap-1.5 sm:gap-2 font-black text-[9px] sm:text-[10px] uppercase tracking-widest group/btn"
                              title="Marcar como Resolvido"
                            >
                              Concluir <CheckCircle2 size={12} className="sm:w-[14px] sm:h-[14px]" />
                            </button>
                          )}
                          {r.status === 'Resolvido' && (
                            <div className="flex items-center gap-1.5 sm:gap-2 px-4 py-2 sm:px-6 sm:py-2.5 bg-slate-50 text-slate-400 rounded-xl sm:rounded-2xl font-black text-[9px] sm:text-[10px] uppercase tracking-widest opacity-50">
                              Finalizado
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {filteredReports.filter(r => r.status === col.id).length === 0 && (
                  <div className="py-20 text-center opacity-10">
                    <p className="text-xs sm:text-sm font-black text-slate-400 uppercase tracking-widest">Vazio</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedOc && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-md animate-in fade-in">
          <div className="bg-white w-full max-w-2xl h-[90vh] sm:h-[600px] rounded-3xl sm:rounded-[3rem] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in duration-300">
            <div className="p-5 sm:p-8 bg-slate-900 text-white flex justify-between items-center">
              <div>
                <h3 className="text-lg sm:text-xl font-black tracking-tight truncate max-w-[200px] sm:max-w-none">{selectedOc.titulo}</h3>
                <p className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Chat com Cidadão · #{selectedOc.id}</p>
              </div>
              <button onClick={() => setSelectedOc(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <X size={20} className="sm:w-[24px] sm:h-[24px]" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-4 sm:space-y-6 bg-slate-50/50 custom-scrollbar">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-slate-200 rounded-full flex items-center justify-center mb-4"><Send size={20} /></div>
                  <p className="font-bold text-xs sm:text-sm">Nenhuma mensagem ainda.</p>
                </div>
              ) : messages.map((m) => (
                <div key={m.id} className={`flex ${m.sender_id === user.id ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] sm:max-w-[80%] p-3.5 sm:p-4 rounded-[1.25rem] sm:rounded-[1.5rem] shadow-sm ${m.sender_id === user.id ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white border border-slate-100 text-slate-800 rounded-tl-none'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[8px] sm:text-[9px] font-black uppercase opacity-70 tracking-widest">{m.sender_name}</span>
                      <span className="text-[8px] sm:text-[9px] font-bold opacity-50">{m.timestamp}</span>
                    </div>
                    <p className="text-xs sm:text-sm font-medium leading-relaxed">{m.content}</p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleSendMessage} className="p-4 sm:p-6 bg-white border-t border-slate-100 flex gap-3 sm:gap-4 items-center">
              <input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Escreva sua resposta..."
                className="flex-1 px-4 py-3 sm:px-6 sm:py-4 bg-slate-50 border-none rounded-xl sm:rounded-2xl focus:ring-2 focus:ring-blue-500 font-bold text-xs sm:text-sm"
              />
              <button type="submit" className="p-3.5 sm:p-4 bg-blue-600 text-white rounded-xl sm:rounded-2xl hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all active:scale-95">
                <Send size={18} className="sm:w-[20px] sm:h-[20px]" />
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
