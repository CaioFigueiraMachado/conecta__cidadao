import { useState, useRef, useEffect } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../contexts/AuthContext';
import { updateUser, findUserByEmail } from '../services/storage';
import { Link } from 'react-router-dom';
import {
  User, Mail, Lock, Camera,
  Image as ImageIcon, Loader2, LogOut, Shield, MapPin,
  ShieldCheck, Star, AlertTriangle, Check, Sparkles, ArrowLeft
} from 'lucide-react';
import Swal from 'sweetalert2';

export default function Perfil() {
  const { user, updateUserSession, logout } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: '',
    confirmPassword: '',
    profilePic: user?.profilepic || user?.avatar || null,
    bannerPic: user?.bannerpic || user?.banner || null
  });

  const [uploadingProfile, setUploadingProfile] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);

  const profileInputRef = useRef(null);
  const bannerInputRef = useRef(null);

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || '',
        email: user.email || '',
        profilePic: user.profilepic || user.avatar || null,
        bannerPic: user.bannerpic || user.banner || null
      }));
    }
  }, [user]);

  const handleImageUpload = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      Swal.fire({ icon: 'error', title: 'Arquivo muito grande', text: 'A imagem deve ter no máximo 2MB.' });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({ ...prev, [type === 'profile' ? 'profilePic' : 'bannerPic']: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    if (formData.password && formData.password !== formData.confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }
    setLoading(true);
    try {
      const updates = { name: formData.name, email: formData.email, profilepic: formData.profilePic, bannerpic: formData.bannerPic };
      if (formData.password) updates.password = formData.password;
      await updateUser(user.id, updates);
      const freshUser = await findUserByEmail(formData.email);
      if (freshUser) {
        updateUserSession(freshUser);
        Swal.fire({ icon: 'success', title: 'Perfil Atualizado!', confirmButtonColor: '#2563eb' });
      }
    } catch (err) {
      setError('Erro ao salvar alterações.');
    } finally {
      setLoading(false);
    }
  };

  const showPrivacyDetails = () => {
    Swal.fire({
      title: '<span class="text-2xl font-black text-slate-800 uppercase tracking-tight">Privacidade & Dados</span>',
      html: `
        <div class="text-left space-y-6 mt-6">
          <div class="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 transition-all hover:shadow-md">
            <h4 class="text-xs font-black text-blue-600 uppercase tracking-widest mb-2">Georreferenciamento</h4>
            <p class="text-sm text-slate-500 font-medium leading-relaxed">A captura de coordenadas ocorre exclusivamente durante a abertura de chamados. Este dado é essencial para a precisão técnica do atendimento público.</p>
          </div>
          
          <div class="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 transition-all hover:shadow-md">
            <h4 class="text-xs font-black text-blue-600 uppercase tracking-widest mb-2">Protocolo de Anonimato</h4>
            <p class="text-sm text-slate-500 font-medium leading-relaxed">Garantimos a opção de reporte sigiloso. Nestes casos, sua identidade é omitida de visualizações públicas, mantendo apenas os dados operacionais da ocorrência.</p>
          </div>

          <div class="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 transition-all hover:shadow-md">
            <h4 class="text-xs font-black text-blue-600 uppercase tracking-widest mb-2">Retenção de Informação</h4>
            <p class="text-sm text-slate-500 font-medium leading-relaxed">Não realizamos rastreio contínuo (tracking). Os dados de geolocalização são vinculados apenas ao histórico estático dos seus envios aprovados.</p>
          </div>
        </div>
      `,
      showConfirmButton: true,
      confirmButtonText: 'ENTENDI E ACEITO',
      buttonsStyling: false,
      customClass: {
        confirmButton: 'w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 transition-all mt-6 shadow-xl shadow-blue-100 outline-none border-none',
        popup: 'rounded-[3rem] p-10 border-none shadow-2xl',
        title: 'text-slate-800'
      }
    });
  };

  return (
    <Layout>
      <div className="bg-slate-50 min-h-screen pb-24">
        
        {/* Banner Section - Full Width */}
        <div className="relative h-80 md:h-[450px] bg-slate-900 overflow-hidden">
          {formData.bannerPic ? (
            <img src={formData.bannerPic} className="w-full h-full object-cover opacity-60" alt="Banner" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-700 via-indigo-800 to-slate-900 opacity-80" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />
          
          <div className="absolute top-8 left-8 md:left-12 flex gap-4">
             <Link to={`/dashboard/${user?.role}`} className="bg-white/10 backdrop-blur-md text-white px-4 py-2.5 rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-white/20 transition-all border border-white/20">
                <ArrowLeft size={14} /> Painel
             </Link>
          </div>

          <button
            onClick={() => bannerInputRef.current.click()}
            className="absolute top-8 right-8 md:right-12 bg-white/10 backdrop-blur-md text-white px-4 py-2.5 rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-white/20 transition-all border border-white/20"
          >
            <ImageIcon size={14} /> Alterar Capa
          </button>
          <input type="file" ref={bannerInputRef} hidden accept="image/*" onChange={(e) => handleImageUpload(e, 'banner')} />
        </div>

        {/* Profile Content - Centered Grid */}
        <div className="max-w-7xl mx-auto px-4 md:px-8 -mt-32 md:-mt-48 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
             
             {/* Left Card: Info & Badges */}
             <div className="lg:col-span-4 space-y-6">
                <div className="bg-white rounded-[3.5rem] shadow-2xl p-10 border border-slate-100 text-center relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 -z-10"></div>
                   
                   {/* Avatar */}
                   <div className="relative group w-32 h-32 md:w-48 md:h-48 mx-auto mb-8 cursor-pointer" onClick={() => profileInputRef.current.click()}>
                      <div className="w-full h-full rounded-[3rem] border-8 border-white bg-slate-100 shadow-2xl overflow-hidden group-hover:scale-105 transition-transform duration-500">
                         {formData.profilePic ? (
                           <img src={formData.profilePic} className="w-full h-full object-cover" alt="Profile" />
                         ) : (
                           <div className="w-full h-full flex items-center justify-center text-5xl font-black text-blue-600">
                              {user.name?.charAt(0).toUpperCase()}
                           </div>
                         )}
                         <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                            <Camera size={32} />
                         </div>
                      </div>
                   </div>
                   <input type="file" ref={profileInputRef} hidden accept="image/*" onChange={(e) => handleImageUpload(e, 'profile')} />

                   <h2 className="text-3xl font-black text-slate-800 mb-1">{user.name}</h2>
                   <p className="text-xs font-black text-blue-600 uppercase tracking-[0.3em] mb-8">{user.role}</p>

                   <div className="grid grid-cols-2 gap-4 mb-8">
                      <div className="bg-slate-50 p-5 rounded-[2rem] border border-slate-100">
                         <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Impacto</p>
                         <p className="text-xl font-black text-slate-800">{user.pontos || 0}</p>
                      </div>
                      <div className="bg-slate-50 p-5 rounded-[2rem] border border-slate-100">
                         <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Status</p>
                         <p className="text-xs font-black text-green-500 uppercase tracking-tighter">Ativo</p>
                      </div>
                   </div>

                   <button onClick={logout} className="w-full flex items-center justify-center gap-2 py-4 text-red-500 font-black text-xs uppercase tracking-widest hover:bg-red-50 rounded-2xl transition-all">
                      <LogOut size={18} /> Encerrar Sessão
                   </button>
                </div>

                <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 blur-3xl rounded-full"></div>
                   <h3 className="text-xl font-black mb-6 flex items-center gap-3"><ShieldCheck className="text-blue-500" /> Segurança</h3>
                   <p className="text-slate-400 text-sm font-medium leading-relaxed mb-6">Sua conta está protegida com criptografia de ponta e autenticação segura.</p>
                   <div className="flex items-center gap-3 bg-white/5 p-4 rounded-2xl border border-white/10">
                      <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center"><Star size={20} /></div>
                      <p className="text-xs font-bold">Nível Diamante Cidadão</p>
                   </div>
                </div>
             </div>

             {/* Right Form: Settings */}
             <div className="lg:col-span-8 space-y-8">
                <div className="bg-white rounded-[3.5rem] shadow-2xl border border-slate-100 overflow-hidden">
                   <div className="p-10 border-b border-slate-50 bg-slate-50/50 flex items-center gap-4">
                      <div className="bg-white p-3 rounded-2xl text-blue-600 shadow-sm"><User size={24} /></div>
                      <div>
                        <h3 className="text-2xl font-black text-slate-800 tracking-tight">Editar Perfil</h3>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Personalize sua experiência no Conecta Cidadão</p>
                      </div>
                   </div>

                   <form onSubmit={handleSave} className="p-10 space-y-12">
                      {error && (
                        <div className="p-5 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm font-bold flex items-center gap-3">
                          <AlertTriangle size={20} /> {error}
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                         <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Nome de Exibição</label>
                            <div className="relative">
                               <User className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                               <input 
                                  required type="text" value={formData.name} 
                                  onChange={e => setFormData({...formData, name: e.target.value})}
                                  className="w-full pl-16 pr-8 py-4 rounded-2xl bg-slate-50 border-none focus:ring-4 focus:ring-blue-500/10 font-bold text-slate-700 transition-all outline-none" 
                               />
                            </div>
                         </div>
                         <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Endereço de E-mail</label>
                            <div className="relative">
                               <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                               <input 
                                  required type="email" value={formData.email} 
                                  onChange={e => setFormData({...formData, email: e.target.value})}
                                  className="w-full pl-16 pr-8 py-4 rounded-2xl bg-slate-50 border-none focus:ring-4 focus:ring-blue-500/10 font-bold text-slate-700 transition-all outline-none" 
                               />
                            </div>
                         </div>
                      </div>

                      <div className="pt-10 border-t border-slate-50">
                         <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-10 flex items-center gap-3">
                            <Lock size={18} className="text-blue-600" /> Senha & Segurança
                         </h4>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div className="space-y-2">
                               <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Nova Senha</label>
                               <input 
                                  type="password" placeholder="••••••••"
                                  value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})}
                                  className="w-full px-8 py-4 rounded-2xl bg-slate-50 border-none focus:ring-4 focus:ring-blue-500/10 font-bold text-slate-700 transition-all outline-none" 
                               />
                            </div>
                            <div className="space-y-2">
                               <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Confirmar Senha</label>
                               <input 
                                  type="password" placeholder="••••••••"
                                  value={formData.confirmPassword} onChange={e => setFormData({...formData, confirmPassword: e.target.value})}
                                  className="w-full px-8 py-4 rounded-2xl bg-slate-50 border-none focus:ring-4 focus:ring-blue-500/10 font-bold text-slate-700 transition-all outline-none" 
                               />
                            </div>
                         </div>
                         <p className="mt-6 text-[11px] text-slate-400 font-bold italic ml-1">Preencha apenas se desejar alterar sua senha de acesso.</p>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center justify-between gap-8 pt-10 border-t border-slate-50">
                         <div className="flex items-center gap-3 text-slate-400 font-bold text-xs uppercase tracking-widest">
                            <Sparkles size={18} className="text-blue-500" /> Última atualização hoje
                         </div>
                         <button 
                           type="submit" disabled={loading}
                           className="w-full sm:w-auto bg-blue-600 text-white px-12 py-5 rounded-[2rem] font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all shadow-2xl shadow-blue-100 flex items-center justify-center gap-3 disabled:opacity-50 active:scale-95"
                         >
                            {loading ? <Loader2 className="animate-spin" /> : <Check size={20} />}
                            {loading ? 'PROCESSANDO...' : 'SALVAR PERFIL'}
                         </button>
                      </div>
                   </form>
                </div>

                <div className="bg-blue-50 p-10 rounded-[3.5rem] border border-blue-100 flex flex-col md:flex-row items-center gap-8">
                   <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center text-blue-600 shadow-xl flex-shrink-0">
                      <MapPin size={32} />
                   </div>
                   <div className="text-center md:text-left flex-1">
                      <h4 className="text-xl font-black text-slate-800 mb-2">Localização & Privacidade</h4>
                      <p className="text-sm text-slate-500 font-medium leading-relaxed">Sua privacidade é nossa prioridade. Suas informações de localização são usadas estritamente para o funcionamento técnico do mapa.</p>
                   </div>
                   <button onClick={showPrivacyDetails} className="bg-white text-blue-600 px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-sm hover:shadow-md transition-all">Ver Detalhes</button>
                </div>
             </div>

          </div>
        </div>
      </div>
    </Layout>
  );
}
