import { useState } from 'react';
import { UserCircle, Plus, Edit, Trash2, X } from 'lucide-react';
import { db, Lideranca } from '../services/database';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

export function Liderancas() {
  const { user } = useAuth();
  const [liderancas, setLiderancas] = useState<Lideranca[]>(db.read('liderancas'));
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Lideranca | null>(null);
  const [formData, setFormData] = useState({ name: '', bairro: '', cidade: '' });

  const resetForm = () => {
    setFormData({ name: '', bairro: '', cidade: '' });
    setEditing(null);
  };

  const handleOpenModal = (lideranca?: Lideranca) => {
    if (lideranca) {
      setEditing(lideranca);
      setFormData({ name: lideranca.name, bairro: lideranca.bairro || '', cidade: lideranca.cidade || '' });
    } else {
      resetForm();
    }
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();

    if (editing) {
      db.update('liderancas', editing.id, { ...formData, updatedAt: now });
      toast.success('Liderança atualizada!');
    } else {
      db.create('liderancas', { id: Date.now().toString(), ...formData, createdAt: now, updatedAt: now });
      toast.success('Liderança cadastrada!');
    }

    db.addLog(user?.id || '', user?.username || '', editing ? 'EDITAR_LIDERANCA' : 'CRIAR_LIDERANCA', `Liderança: ${formData.name}`);
    setLiderancas(db.read('liderancas'));
    setShowModal(false);
    resetForm();
  };

  const handleDelete = (lideranca: Lideranca) => {
    if (window.confirm(`Deseja excluir ${lideranca.name}?`)) {
      db.delete('liderancas', lideranca.id);
      db.addLog(user?.id || '', user?.username || '', 'EXCLUIR_LIDERANCA', `Liderança excluída: ${lideranca.name}`);
      setLiderancas(db.read('liderancas'));
      toast.success('Liderança excluída!');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-pink-600 rounded-lg flex items-center justify-center">
            <UserCircle className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Lideranças</h1>
            <p className="text-gray-600">Cadastro de lideranças comunitárias</p>
          </div>
        </div>
        <button onClick={() => handleOpenModal()} className="flex items-center gap-2 bg-pink-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-pink-700 transition-all shadow-lg">
          <Plus size={20} />Nova Liderança
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {liderancas.map(lideranca => (
          <div key={lideranca.id} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-gray-900">{lideranca.name}</h3>
                {lideranca.bairro && <p className="text-sm text-gray-600">Bairro: {lideranca.bairro}</p>}
                {lideranca.cidade && <p className="text-sm text-gray-600">Cidade: {lideranca.cidade}</p>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleOpenModal(lideranca)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit size={18} /></button>
                <button onClick={() => handleDelete(lideranca)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={18} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="border-b px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">{editing ? 'Editar' : 'Nova'} Liderança</h2>
              <button onClick={() => { setShowModal(false); resetForm(); }} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div><label className="block text-sm font-medium mb-2">Nome *</label><input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-pink-500" required /></div>
              <div><label className="block text-sm font-medium mb-2">Bairro</label><input type="text" value={formData.bairro} onChange={(e) => setFormData({...formData, bairro: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-pink-500" /></div>
              <div><label className="block text-sm font-medium mb-2">Cidade</label><input type="text" value={formData.cidade} onChange={(e) => setFormData({...formData, cidade: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-pink-500" /></div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => { setShowModal(false); resetForm(); }} className="flex-1 px-6 py-3 border rounded-lg hover:bg-gray-50">Cancelar</button>
                <button type="submit" className="flex-1 bg-pink-600 text-white px-6 py-3 rounded-lg hover:bg-pink-700 shadow-lg">{editing ? 'Salvar' : 'Cadastrar'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
