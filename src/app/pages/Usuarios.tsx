import { useState, useEffect } from 'react';
import { db, User, Colaborador } from '../services/database';
import { Plus, Edit, Trash2, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';

export function Usuarios() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const [formData, setFormData] = useState({
    username: '',
    password: '',
    name: '',
    colaboradorId: '',
    profiles: [] as ('admin' | 'user' | 'viewer')[]
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setUsers(db.read<User>('users'));
    setColaboradores(db.read<Colaborador>('colaboradores'));
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        username: user.username,
        password: '',
        name: user.name,
        colaboradorId: user.colaboradorId || '',
        profiles: user.profiles || []
      });
    } else {
      setEditingUser(null);
      setFormData({
        username: '',
        password: '',
        name: '',
        colaboradorId: '',
        profiles: []
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingUser(null);
  };

  const handleProfileToggle = (profile: 'admin' | 'user' | 'viewer') => {
    setFormData(prev => ({
      ...prev,
      profiles: prev.profiles.includes(profile)
        ? prev.profiles.filter(p => p !== profile)
        : [...prev.profiles, profile]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.username || !formData.name) {
      toast.error('Preencha os campos obrigatórios!');
      return;
    }

    if (!editingUser && !formData.password) {
      toast.error('Senha é obrigatória para novos usuários!');
      return;
    }

    if (formData.profiles.length === 0) {
      toast.error('Selecione pelo menos um perfil!');
      return;
    }

    // Verificar se colaborador existe
    if (formData.colaboradorId) {
      const colaborador = db.findById<Colaborador>('colaboradores', formData.colaboradorId);
      if (!colaborador) {
        toast.error('Colaborador não encontrado!');
        return;
      }
    }

    try {
      if (editingUser) {
        // Atualizar usuário
        const updateData: Partial<User> = {
          username: formData.username,
          name: formData.name,
          colaboradorId: formData.colaboradorId || undefined,
          profiles: formData.profiles,
          role: formData.profiles.includes('admin') ? 'admin' : 
                formData.profiles.includes('user') ? 'user' : 'viewer'
        };

        if (formData.password) {
          updateData.password = formData.password;
        }

        db.update('users', editingUser.id, updateData);
        db.addLog(currentUser?.id || '', currentUser?.username || '', 'UPDATE', `Usuário ${formData.username} atualizado`);
        toast.success('Usuário atualizado com sucesso!');
      } else {
        // Criar novo usuário
        const newUser: User = {
          id: Date.now().toString(),
          username: formData.username,
          password: formData.password,
          name: formData.name,
          colaboradorId: formData.colaboradorId || undefined,
          profiles: formData.profiles,
          role: formData.profiles.includes('admin') ? 'admin' : 
                formData.profiles.includes('user') ? 'user' : 'viewer',
          createdAt: new Date().toISOString()
        };

        db.create('users', newUser);
        db.addLog(currentUser?.id || '', currentUser?.username || '', 'CREATE', `Usuário ${formData.username} criado`);
        toast.success('Usuário cadastrado com sucesso!');
      }

      loadData();
      handleCloseModal();
    } catch (error) {
      toast.error('Erro ao salvar usuário!');
      console.error(error);
    }
  };

  const handleDelete = (user: User) => {
    if (user.id === currentUser?.id) {
      toast.error('Você não pode excluir seu próprio usuário!');
      return;
    }

    if (confirm(`Deseja realmente excluir o usuário ${user.name}?`)) {
      db.delete('users', user.id);
      db.addLog(currentUser?.id || '', currentUser?.username || '', 'DELETE', `Usuário ${user.username} excluído`);
      toast.success('Usuário excluído com sucesso!');
      loadData();
    }
  };

  const getColaboradorName = (colaboradorId?: string) => {
    if (!colaboradorId) return '-';
    const colaborador = colaboradores.find(c => c.id === colaboradorId);
    return colaborador?.name || '-';
  };

  const getProfilesLabel = (profiles: string[]) => {
    if (!profiles || profiles.length === 0) return '-';
    return profiles.map(p => {
      if (p === 'admin') return 'Admin';
      if (p === 'user') return 'Usuário';
      if (p === 'viewer') return 'Visualizador';
      return p;
    }).join(', ');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Usuários</h1>
          <p className="text-gray-600 mt-1">Gerencie os usuários do sistema</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors duration-200 shadow-md"
        >
          <Plus size={20} />
          Novo Usuário
        </button>
      </div>

      {/* Barra de Pesquisa */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Pesquisar por nome ou username..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Tabela */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Username</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Nome</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Colaborador</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Perfis</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    Nenhum usuário encontrado
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm text-gray-900">{user.username}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{user.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{getColaboradorName(user.colaboradorId)}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{getProfilesLabel(user.profiles)}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleOpenModal(user)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(user)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Excluir"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">
                {editingUser ? 'Editar Usuário' : 'Novo Usuário'}
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Colaborador */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Colaborador (opcional)
                </label>
                <select
                  value={formData.colaboradorId}
                  onChange={(e) => setFormData({ ...formData, colaboradorId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Selecione um colaborador</option>
                  {colaboradores.map(col => (
                    <option key={col.id} value={col.id}>{col.name} - {col.cpf}</option>
                  ))}
                </select>
                <p className="text-sm text-gray-500 mt-1">Vincule este usuário a um colaborador existente</p>
              </div>

              {/* Username */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Username <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              {/* Nome */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome Completo <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              {/* Senha */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Senha {!editingUser && <span className="text-red-500">*</span>}
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required={!editingUser}
                />
                {editingUser && (
                  <p className="text-sm text-gray-500 mt-1">Deixe em branco para manter a senha atual</p>
                )}
              </div>

              {/* Perfis */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Perfis de Acesso <span className="text-red-500">*</span>
                </label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.profiles.includes('admin')}
                      onChange={() => handleProfileToggle('admin')}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <div>
                      <span className="font-medium text-gray-900">Administrador</span>
                      <p className="text-sm text-gray-500">Acesso total ao sistema</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-2 p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.profiles.includes('user')}
                      onChange={() => handleProfileToggle('user')}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <div>
                      <span className="font-medium text-gray-900">Usuário</span>
                      <p className="text-sm text-gray-500">Pode criar e editar registros</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-2 p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.profiles.includes('viewer')}
                      onChange={() => handleProfileToggle('viewer')}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <div>
                      <span className="font-medium text-gray-900">Visualizador</span>
                      <p className="text-sm text-gray-500">Apenas visualização, sem edição</p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Botões */}
              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg transition-colors duration-200 font-medium"
                >
                  {editingUser ? 'Atualizar' : 'Cadastrar'}
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 rounded-lg transition-colors duration-200 font-medium"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
