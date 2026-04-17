import { useState } from 'react';
import { Building2, Plus, Edit, Trash2, X, Tag, MapPin } from 'lucide-react';
import { db, Unidade } from '../services/database';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { buscarCep } from '../services/cep';

export function Unidades() {
  const { user } = useAuth();
  const [unidades, setUnidades] = useState<Unidade[]>(db.read('unidades'));
  const [showModal, setShowModal] = useState(false);
  const [editingUnidade, setEditingUnidade] = useState<Unidade | null>(null);
  const [loadingCep, setLoadingCep] = useState(false);
  const [especialidadeInput, setEspecialidadeInput] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    codigo: '',
    cep: '',
    rua: '',
    bairro: '',
    cidade: '',
    estado: '',
    numero: '',
    complemento: '',
    mapaUrl: '',
    especialidades: [] as string[],
  });

  const resetForm = () => {
    setFormData({
      name: '',
      codigo: '',
      cep: '',
      rua: '',
      bairro: '',
      cidade: '',
      estado: '',
      numero: '',
      complemento: '',
      mapaUrl: '',
      especialidades: [],
    });
    setEditingUnidade(null);
    setEspecialidadeInput('');
  };

  const handleOpenModal = (unidade?: Unidade) => {
    if (unidade) {
      setEditingUnidade(unidade);
      setFormData({
        name: unidade.name,
        codigo: unidade.codigo,
        cep: unidade.cep || '',
        rua: unidade.rua || '',
        bairro: unidade.bairro || '',
        cidade: unidade.cidade || '',
        estado: unidade.estado || '',
        numero: unidade.numero || '',
        complemento: unidade.complemento || '',
        mapaUrl: unidade.mapaUrl || '',
        especialidades: unidade.especialidades,
      });
    } else {
      resetForm();
    }
    setShowModal(true);
  };

  const handleBuscarCep = async () => {
    if (!formData.cep || formData.cep.length < 8) {
      toast.error('Digite um CEP válido');
      return;
    }

    setLoadingCep(true);
    const data = await buscarCep(formData.cep);
    setLoadingCep(false);

    if (data) {
      setFormData({
        ...formData,
        cep: data.cep,
        rua: data.logradouro,
        bairro: data.bairro,
        cidade: data.localidade,
        estado: data.uf,
      });
      toast.success('CEP encontrado!');
    } else {
      toast.error('CEP não encontrado.');
    }
  };

  const handleAddEspecialidade = () => {
    const esp = especialidadeInput.trim();
    if (esp && !formData.especialidades.includes(esp)) {
      setFormData({
        ...formData,
        especialidades: [...formData.especialidades, esp]
      });
      setEspecialidadeInput('');
    }
  };

  const handleRemoveEspecialidade = (esp: string) => {
    setFormData({
      ...formData,
      especialidades: formData.especialidades.filter(e => e !== esp)
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const now = new Date().toISOString();

    if (editingUnidade) {
      const updated: Unidade = {
        ...editingUnidade,
        ...formData,
        updatedAt: now,
      };
      db.update('unidades', editingUnidade.id, updated);
      db.addLog(user?.id || '', user?.username || '', 'EDITAR_UNIDADE', `Unidade editada: ${formData.name}`);
      toast.success('Unidade atualizada!');
    } else {
      const newUnidade: Unidade = {
        id: Date.now().toString(),
        ...formData,
        createdAt: now,
        updatedAt: now,
      };
      db.create('unidades', newUnidade);
      db.addLog(user?.id || '', user?.username || '', 'CRIAR_UNIDADE', `Unidade criada: ${formData.name}`);
      toast.success('Unidade cadastrada!');
    }

    setUnidades(db.read('unidades'));
    setShowModal(false);
    resetForm();
  };

  const handleDelete = (unidade: Unidade) => {
    if (window.confirm(`Deseja excluir ${unidade.name}?`)) {
      db.delete('unidades', unidade.id);
      db.addLog(user?.id || '', user?.username || '', 'EXCLUIR_UNIDADE', `Unidade excluída: ${unidade.name}`);
      setUnidades(db.read('unidades'));
      toast.success('Unidade excluída!');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center">
            <Building2 className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Unidades</h1>
            <p className="text-gray-600">Gerencie unidades de atendimento</p>
          </div>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-all shadow-lg"
        >
          <Plus size={20} />
          Nova Unidade
        </button>
      </div>

      {/* List */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {unidades.map(unidade => (
          <div key={unidade.id} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-bold text-gray-900 text-lg">{unidade.name}</h3>
                <p className="text-sm text-gray-600">Código: {unidade.codigo}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleOpenModal(unidade)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit size={18} /></button>
                <button onClick={() => handleDelete(unidade)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={18} /></button>
              </div>
            </div>
            
            {unidade.cidade && (
              <p className="text-sm text-gray-600 flex items-center gap-1 mb-3">
                <MapPin size={14} />
                {unidade.cidade}, {unidade.estado}
              </p>
            )}

            {unidade.especialidades.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {unidade.especialidades.map((esp, idx) => (
                  <span key={idx} className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs rounded-full">{esp}</span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">{editingUnidade ? 'Editar' : 'Nova'} Unidade</h2>
              <button onClick={() => { setShowModal(false); resetForm(); }} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div>
                <h3 className="font-bold mb-4 pb-2 border-b">Dados da Unidade</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2"><label className="block text-sm font-medium mb-2">Nome *</label><input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500" required /></div>
                  <div><label className="block text-sm font-medium mb-2">Código *</label><input type="text" value={formData.codigo} onChange={(e) => setFormData({...formData, codigo: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500" required /></div>
                </div>
              </div>

              <div>
                <h3 className="font-bold mb-4 pb-2 border-b">Endereço</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">CEP</label>
                    <div className="flex gap-2">
                      <input type="text" value={formData.cep} onChange={(e) => setFormData({...formData, cep: e.target.value})} className="flex-1 px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500" />
                      <button type="button" onClick={handleBuscarCep} disabled={loadingCep} className="px-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">{loadingCep ? '...' : 'Buscar'}</button>
                    </div>
                  </div>
                  <div className="md:col-span-2"><label className="block text-sm font-medium mb-2">Rua</label><input type="text" value={formData.rua} onChange={(e) => setFormData({...formData, rua: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500" /></div>
                  <div><label className="block text-sm font-medium mb-2">Número</label><input type="text" value={formData.numero} onChange={(e) => setFormData({...formData, numero: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500" /></div>
                  <div className="md:col-span-2"><label className="block text-sm font-medium mb-2">Complemento</label><input type="text" value={formData.complemento} onChange={(e) => setFormData({...formData, complemento: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500" /></div>
                  <div><label className="block text-sm font-medium mb-2">Bairro</label><input type="text" value={formData.bairro} onChange={(e) => setFormData({...formData, bairro: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500" /></div>
                  <div><label className="block text-sm font-medium mb-2">Cidade</label><input type="text" value={formData.cidade} onChange={(e) => setFormData({...formData, cidade: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500" /></div>
                  <div><label className="block text-sm font-medium mb-2">Estado</label><input type="text" value={formData.estado} onChange={(e) => setFormData({...formData, estado: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500" maxLength={2} /></div>
                </div>
              </div>

              <div>
                <h3 className="font-bold mb-4 pb-2 border-b flex items-center gap-2"><Tag size={18} />Especialidades</h3>
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input type="text" value={especialidadeInput} onChange={(e) => setEspecialidadeInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddEspecialidade())} placeholder="Digite uma especialidade" className="flex-1 px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500" />
                    <button type="button" onClick={handleAddEspecialidade} className="px-6 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Adicionar</button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.especialidades.map((esp, idx) => (
                      <span key={idx} className="px-3 py-2 bg-indigo-100 text-indigo-700 rounded-lg flex items-center gap-2">
                        {esp}
                        <button type="button" onClick={() => handleRemoveEspecialidade(esp)} className="hover:text-red-600"><X size={16} /></button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">URL do Mapa (opcional)</label>
                <input type="text" value={formData.mapaUrl} onChange={(e) => setFormData({...formData, mapaUrl: e.target.value})} placeholder="https://..." className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500" />
                {formData.mapaUrl && <img src={formData.mapaUrl} alt="Mapa" className="mt-3 rounded-lg max-h-48 object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />}
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <button type="button" onClick={() => { setShowModal(false); resetForm(); }} className="flex-1 px-6 py-3 border rounded-lg hover:bg-gray-50">Cancelar</button>
                <button type="submit" className="flex-1 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 shadow-lg">{editingUnidade ? 'Salvar' : 'Cadastrar'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
