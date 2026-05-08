import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { getAllUsers, updateUser, registerUser, deleteUser } from '../../services/storage';
import { Pencil, Plus, X, Check, Search, Trash2, Shield, User, Building, Heart, RefreshCw } from 'lucide-react';
import Swal from 'sweetalert2';

const roleLabel = (role) => ({ cidadao: 'Cidadão', orgao: 'Órgão Público', admin: 'Admin', parceiro: 'Parceiro' }[role] || role);
const roleColor = (role) => ({ 
  admin: 'bg-purple-50 text-purple-600 border-purple-100', 
  orgao: 'bg-indigo-50 text-indigo-600 border-indigo-100', 
  parceiro: 'bg-pink-50 text-pink-600 border-pink-100', 
  cidadao: 'bg-blue-50 text-blue-600 border-blue-100' 
}[role] || 'bg-slate-50 text-slate-600 border-slate-100');

export default function GestaoUsuarios() {
  const [users, setUsers] = useState([]);
  const [filtro, setFiltro] = useState('todos');
  const [editando, setEditando] = useState(null);
  const [showNovo, setShowNovo] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'cidadao' });
  const [novoForm, setNovoForm] = useState({ name: '', email: '', password: '', role: 'orgao' });
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [loading, setLoading] = useState(true);

  const reload = async () => {
    setLoading(true);
    try {
      const data = await getAllUsers();
      setUsers(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { reload(); }, []);

  const filtrados = (filtro === 'todos' ? users : users.filter(u => u.role === filtro))
    .filter(u => 
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

  const abrirEdicao = (u) => { 
    setEditando(u.id); 
    setForm({ name: u.name, email: u.email, password: u.password, role: u.role }); 
    setErro(''); 
  };

  const salvarEdicao = async () => {
    if (!form.name || !form.email) { setErro('Campos obrigatórios!'); return; }
    try {
      await updateUser(editando, form);
      await reload();
      setEditando(null);
      setSucesso('Usuário atualizado!');
      setTimeout(() => setSucesso(''), 3000);
    } catch (e) {
      setErro('Erro ao atualizar usuário');
    }
  };

  const criarUsuario = async () => {
    setErro('');
    if (!novoForm.name || !novoForm.email || !novoForm.password) { setErro('Preencha todos os campos!'); return; }
    try {
      await registerUser(novoForm);
      await reload();
      setShowNovo(false);
      setNovoForm({ name: '', email: '', password: '', role: 'orgao' });
      setSucesso('Usuário criado com sucesso!');
      setTimeout(() => setSucesso(''), 3000);
    } catch (e) { 
      setErro(e.message); 
    }
  };

  const deletarUsuario = async (u) => {
    const result = await Swal.fire({
      title: 'Tem certeza?',
      text: `Você está prestes a excluir o usuário ${u.name}. Esta ação não pode ser desfeita.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#94a3b8',
      confirmButtonText: 'Sim, excluir!',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        await deleteUser(u.id);
        await reload();
        Swal.fire('Excluído!', 'O usuário foi removido com sucesso.', 'success');
      } catch (error) {
        Swal.fire('Erro!', `Não foi possível excluir: ${error.message}`, 'error');
      }
    }
  };

  return (
    <DashboardLayout 
      title="Gestão de Usuários"
      headerAction={
        <button 
          onClick={reload} 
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
        
        {/* Toolbar */}
        <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex-1 flex flex-col md:flex-row gap-4 max-w-3xl">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Pesquisar por nome ou e-mail..." 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
                className="w-full pl-12 pr-6 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 font-medium text-sm outline-none transition-all" 
              />
            </div>
            <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200">
              {['todos', 'cidadao', 'orgao', 'parceiro', 'admin'].map(f => (
                <button 
                  key={f} 
                  onClick={() => setFiltro(f)} 
                  className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${filtro === f ? 'bg-white text-blue-600 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  {f === 'todos' ? 'Todos' : roleLabel(f).split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
          <button 
            onClick={() => setShowNovo(true)} 
            className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all active:scale-95"
          >
            <Plus size={20} /> Novo Usuário
          </button>
        </div>

        {sucesso && (
          <div className="p-4 bg-green-50 text-green-600 rounded-2xl border border-green-100 flex items-center gap-3 animate-in slide-in-from-top-4">
            <Check size={18} className="bg-green-600 text-white rounded-full p-0.5" />
            <span className="text-xs font-black uppercase tracking-widest">{sucesso}</span>
          </div>
        )}

        {/* Users Table */}
        <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Identificação</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Perfil</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Engajamento</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                  <tr>
                    <td colSpan="4" className="px-8 py-20 text-center">
                      <div className="w-8 h-8 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
                    </td>
                  </tr>
                ) : filtrados.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-8 py-20 text-center opacity-40">
                      <Search size={48} className="mx-auto mb-4" />
                      <p className="font-black text-xs uppercase tracking-widest">Nenhum usuário encontrado</p>
                    </td>
                  </tr>
                ) : filtrados.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-black text-lg border border-blue-100 overflow-hidden shadow-sm">
                          {u.profilepic || u.profilePic ? (
                            <img src={u.profilepic || u.profilePic} className="w-full h-full object-cover" alt="" />
                          ) : (
                            u.name.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div>
                          {editando === u.id ? (
                            <div className="space-y-1">
                              <input 
                                value={form.name} 
                                onChange={e => setForm({ ...form, name: e.target.value })} 
                                className="px-3 py-1 bg-white border border-slate-200 rounded-lg font-bold text-sm focus:ring-2 focus:ring-blue-500 block outline-none" 
                              />
                              <input 
                                value={form.email} 
                                onChange={e => setForm({ ...form, email: e.target.value })} 
                                className="px-3 py-1 bg-white border border-slate-200 rounded-lg font-bold text-[10px] focus:ring-2 focus:ring-blue-500 block outline-none" 
                              />
                            </div>
                          ) : (
                            <>
                              <p className="text-sm font-black text-slate-800">{u.name}</p>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{u.email}</p>
                            </>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      {editando === u.id ? (
                        <select 
                          value={form.role} 
                          onChange={e => setForm({ ...form, role: e.target.value })} 
                          className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold text-xs outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="cidadao">Cidadão</option>
                          <option value="orgao">Órgão</option>
                          <option value="parceiro">Parceiro</option>
                          <option value="admin">Admin</option>
                        </select>
                      ) : (
                        <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border shadow-sm ${roleColor(u.role)}`}>
                          {roleLabel(u.role)}
                        </span>
                      )}
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black text-slate-800">{u.pontos ?? 0}</span>
                        <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">PTS</span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex justify-end gap-3">
                        {editando === u.id ? (
                          <>
                            <button onClick={salvarEdicao} className="p-3 bg-green-500 text-white rounded-xl hover:bg-green-600 shadow-lg shadow-green-100 transition-all active:scale-90"><Check size={18} /></button>
                            <button onClick={() => setEditando(null)} className="p-3 bg-slate-100 text-slate-400 rounded-xl hover:bg-slate-200 transition-all active:scale-90"><X size={18} /></button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => abrirEdicao(u)} className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:bg-blue-600 hover:text-white transition-all active:scale-90 shadow-sm"><Pencil size={18} /></button>
                            <button onClick={() => deletarUsuario(u)} className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:bg-red-600 hover:text-white transition-all active:scale-90 shadow-sm"><Trash2 size={18} /></button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* New User Modal */}
      {showNovo && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 bg-slate-900 text-white flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-black tracking-tight">Novo Acesso</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Configurar credenciais administrativas</p>
              </div>
              <button onClick={() => setShowNovo(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={28} /></button>
            </div>
            
            <div className="p-10 space-y-6">
              {erro && <div className="p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100 font-bold text-xs">{erro}</div>}
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nome Completo</label>
                <input 
                  value={novoForm.name} 
                  onChange={e => setNovoForm({ ...novoForm, name: e.target.value })} 
                  className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 font-bold text-sm outline-none transition-all" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">E-mail Corporativo</label>
                <input 
                  type="email" 
                  value={novoForm.email} 
                  onChange={e => setNovoForm({ ...novoForm, email: e.target.value })} 
                  className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 font-bold text-sm outline-none transition-all" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Senha Provisória</label>
                <input 
                  type="text" 
                  value={novoForm.password} 
                  onChange={e => setNovoForm({ ...novoForm, password: e.target.value })} 
                  className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 font-bold text-sm outline-none transition-all" 
                />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Perfil de Acesso</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'orgao', icon: Building },
                    { id: 'parceiro', icon: Heart },
                    { id: 'cidadao', icon: User },
                    { id: 'admin', icon: Shield }
                  ].map(r => (
                    <button 
                      key={r.id} 
                      onClick={() => setNovoForm({ ...novoForm, role: r.id })} 
                      className={`flex items-center justify-center gap-2 py-4 rounded-2xl border transition-all text-[10px] font-black uppercase tracking-widest ${novoForm.role === r.id ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-100' : 'bg-slate-50 text-slate-400 border-slate-100 hover:bg-slate-100'}`}
                    >
                      <r.icon size={14} />
                      {roleLabel(r.id).split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>

              <button 
                onClick={criarUsuario} 
                className="w-full py-5 bg-blue-600 text-white rounded-[2rem] font-black text-xs uppercase tracking-widest hover:bg-blue-700 shadow-xl shadow-blue-100 mt-4 transition-all active:scale-95"
              >
                Confirmar Cadastro
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
