import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { 
  getSystemSettings, updateSystemSettings, 
  getCategories, addCategory, deleteCategory 
} from '../../services/storage';
import { 
  Settings, Save, Plus, Trash2, Megaphone, ShieldAlert, Zap, Layers, CheckCircle
} from 'lucide-react';
import Swal from 'sweetalert2';

export default function ConfiguracoesGerais() {
  const [systemSettings, setSystemSettings] = useState({
    points_per_report: 50,
    points_on_resolve: 100,
    global_alert: '',
    maintenance_mode: false
  });
  const [categories, setCategories] = useState([]);
  const [newCat, setNewCat] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      const [settings, cats] = await Promise.all([
        getSystemSettings(),
        getCategories()
      ]);
      setSystemSettings(settings);
      setCategories(cats);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSystemSettings(systemSettings);
      Swal.fire({ 
        icon: 'success', 
        title: 'Configurações Atualizadas', 
        text: 'As regras do sistema foram aplicadas com sucesso.',
        timer: 2000, 
        showConfirmButton: false,
        confirmButtonColor: '#2563eb'
      });
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Erro', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleAddCat = async () => {
    if (!newCat.trim()) return;
    try {
      await addCategory(newCat);
      setNewCat('');
      loadData();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Erro', text: err.message });
    }
  };

  const handleDeleteCat = async (id) => {
    try {
      await deleteCategory(id);
      loadData();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Erro', text: err.message });
    }
  };

  return (
    <DashboardLayout title="Configurações do Sistema">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Points & Global Config */}
          <div className="bg-white rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-10 border border-slate-100 shadow-sm space-y-8 sm:space-y-10">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="p-3 sm:p-4 bg-blue-50 text-blue-600 rounded-xl sm:rounded-2xl"><Settings size={20} className="sm:w-[24px] sm:h-[24px]" /></div>
              <div>
                <h3 className="text-xl font-black text-slate-800">Regras de Negócio</h3>
                <p className="text-xs text-slate-400 font-medium">Controle de gamificação e alertas</p>
              </div>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block ml-2">Pontos / Reporte</label>
                  <div className="relative">
                    <Zap size={16} className="absolute left-6 top-1/2 -translate-y-1/2 text-blue-500" />
                    <input 
                      type="number" 
                      value={systemSettings.points_per_report}
                      onChange={(e) => setSystemSettings({...systemSettings, points_per_report: parseInt(e.target.value)})}
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-14 pr-6 py-4 font-black focus:ring-2 ring-blue-500 outline-none transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block ml-2">Pontos / Resolução</label>
                  <div className="relative">
                    <CheckCircle size={16} className="absolute left-6 top-1/2 -translate-y-1/2 text-emerald-500" />
                    <input 
                      type="number" 
                      value={systemSettings.points_on_resolve}
                      onChange={(e) => setSystemSettings({...systemSettings, points_on_resolve: parseInt(e.target.value)})}
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-14 pr-6 py-4 font-black focus:ring-2 ring-blue-500 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block ml-2 flex items-center gap-2">
                  <Megaphone size={14} /> Alerta Global do Sistema
                </label>
                <textarea 
                  value={systemSettings.global_alert}
                  onChange={(e) => setSystemSettings({...systemSettings, global_alert: e.target.value})}
                  placeholder="Ex: Teremos manutenção programada às 02:00..."
                  className="w-full bg-slate-50 border border-slate-100 rounded-[2rem] px-8 py-6 font-medium focus:ring-2 ring-blue-500 outline-none h-32 resize-none transition-all"
                />
              </div>

              <div className="flex items-center justify-between p-6 sm:p-8 bg-slate-900 rounded-2xl sm:rounded-[2.5rem] text-white shadow-xl">
                <div>
                  <p className="font-black text-base sm:text-lg flex items-center gap-2 tracking-tighter">
                    <ShieldAlert className="text-red-500 w-[18px] h-[18px] sm:w-[20px] sm:h-[20px]" /> Modo Manutenção
                  </p>
                  <p className="text-[9px] sm:text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Bloqueia novos acessos</p>
                </div>
                <button 
                  type="button"
                  onClick={() => setSystemSettings({...systemSettings, maintenance_mode: !systemSettings.maintenance_mode})}
                  className={`w-16 h-9 rounded-full transition-all relative ${systemSettings.maintenance_mode ? 'bg-red-500 shadow-lg shadow-red-500/30' : 'bg-slate-700'}`}
                >
                  <div className={`absolute top-1.5 w-6 h-6 bg-white rounded-full shadow-md transition-all ${systemSettings.maintenance_mode ? 'left-8' : 'left-1.5'}`}></div>
                </button>
              </div>

              <button 
                type="submit" 
                disabled={saving}
                className="w-full bg-blue-600 text-white py-6 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all flex items-center justify-center gap-3 shadow-2xl shadow-blue-500/20 active:scale-95 disabled:opacity-50"
              >
                {saving ? 'PROCESSANDO...' : <><Save size={20} /> APLICAR ALTERAÇÕES</>}
              </button>
            </form>
          </div>

          {/* Categories Management */}
          <div className="bg-white rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-10 border border-slate-100 shadow-sm flex flex-col space-y-8 sm:space-y-10">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="p-3 sm:p-4 bg-purple-50 text-purple-600 rounded-xl sm:rounded-2xl"><Layers size={20} className="sm:w-[24px] sm:h-[24px]" /></div>
              <div>
                <h3 className="text-xl font-black text-slate-800">Categorias de Demanda</h3>
                <p className="text-[10px] sm:text-xs text-slate-400 font-medium">Gestão de tipos de ocorrências</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <input 
                type="text" 
                placeholder="Ex: Iluminação Pública..." 
                value={newCat}
                onChange={(e) => setNewCat(e.target.value)}
                className="w-full sm:flex-1 bg-slate-50 border border-slate-100 rounded-xl sm:rounded-2xl px-5 sm:px-6 py-3.5 sm:py-4 font-bold focus:ring-2 ring-blue-500 outline-none transition-all text-sm sm:text-base"
              />
              <button 
                onClick={handleAddCat}
                className="bg-slate-900 text-white w-full sm:w-auto px-6 sm:px-10 py-4 sm:py-0 rounded-xl sm:rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-600 transition-all flex items-center justify-center gap-2 active:scale-95"
              >
                <Plus size={18} /> ADD
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 sm:space-y-4 max-h-[450px] pr-2 custom-scrollbar">
              {categories.length > 0 ? categories.map(cat => (
                <div key={cat.id} className="flex items-center justify-between p-4 sm:p-5 bg-slate-50 rounded-xl sm:rounded-2xl border border-slate-100 group hover:border-blue-200 transition-all">
                  <span className="font-black text-slate-700 uppercase text-[10px] sm:text-xs tracking-widest truncate mr-2">{cat.name}</span>
                  <button 
                    onClick={() => handleDeleteCat(cat.id)}
                    className="p-2 sm:p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg sm:rounded-xl transition-all opacity-100 sm:opacity-0 group-hover:opacity-100 flex-shrink-0"
                  >
                    <Trash2 size={18} className="sm:w-[20px] sm:h-[20px]" />
                  </button>
                </div>
              )) : (
                <div className="py-20 text-center opacity-20">
                  <Layers size={48} className="mx-auto mb-4" />
                  <p className="text-xs font-black uppercase tracking-widest">Nenhuma categoria</p>
                </div>
              )}
            </div>
          </div>

        </div>
    </DashboardLayout>
  );
}
