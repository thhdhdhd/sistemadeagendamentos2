import { useState } from 'react';
import { Briefcase, Plus, Edit, Trash2, Search, X, DollarSign, Building } from 'lucide-react';
import { db, Colaborador, Lideranca } from '../services/database';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { buscarCep } from '../services/cep';

export function Colaboradores() {
  const { user } = useAuth();
  const [colaboradores, setColaboradores] = useState<Colaborador[]>(db.read('colaboradores'));
  const [showModal, setShowModal] = useState(false);
  const [editingColaborador, setEditingColaborador] = useState<Colaborador | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingCep, setLoadingCep] = useState(false);

  const liderancas = db.read<Lideranca>('liderancas');

  const [formData, setFormData] = useState({
    name: '',
    cpf: '',
    rg: '',
    tituloEleitor: '',
    zona: '',
    secao: '',
    foto: '',
    cep: '',
    rua: '',
    bairro: '',
    cidade: '',
    estado: '',
    numero: '',
    complemento: '',
    telefone: '',
    whatsapp: false,
    email: '',
    salario: '',
    formaPagamento: 'pix' as 'pix' | 'transferencia',
    pixTipoChave: 'cpf' as 'cpf' | 'email' | 'telefone' | 'aleatoria',
    pixChave: '',
    banco: '',
    outroBanco: '',
    agencia: '',
    conta: '',
    frequenciaPagamento: 'mensal' as 'diario' | 'semanal' | 'mensal',
    liderancaId: '',
    observacao: '',
  });

  const bancos = ['Banco do Brasil', 'Caixa Econômica', 'Bradesco', 'Itaú', 'Santander', 'Nubank', 'Inter', 'Outro'];

  const filteredColaboradores = colaboradores.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.cpf.includes(searchTerm)
  );

  const resetForm = () => {
    setFormData({
      name: '',
      cpf: '',
      rg: '',
      tituloEleitor: '',
      zona: '',
      secao: '',
      foto: '',
      cep: '',
      rua: '',
      bairro: '',
      cidade: '',
      estado: '',
      numero: '',
      complemento: '',
      telefone: '',
      whatsapp: false,
      email: '',
      salario: '',
      formaPagamento: 'pix',
      pixTipoChave: 'cpf',
      pixChave: '',
      banco: '',
      outroBanco: '',
      agencia: '',
      conta: '',
      frequenciaPagamento: 'mensal',
      liderancaId: '',
      observacao: '',
    });
    setEditingColaborador(null);
  };

  const handleOpenModal = (colaborador?: Colaborador) => {
    if (colaborador) {
      setEditingColaborador(colaborador);
      setFormData({
        name: colaborador.name,
        cpf: colaborador.cpf,
        rg: colaborador.rg || '',
        tituloEleitor: colaborador.tituloEleitor || '',
        zona: colaborador.zona || '',
        secao: colaborador.secao || '',
        foto: colaborador.foto || '',
        cep: colaborador.cep || '',
        rua: colaborador.rua || '',
        bairro: colaborador.bairro || '',
        cidade: colaborador.cidade || '',
        estado: colaborador.estado || '',
        numero: colaborador.numero || '',
        complemento: colaborador.complemento || '',
        telefone: colaborador.telefone || '',
        whatsapp: colaborador.whatsapp || false,
        email: colaborador.email || '',
        salario: colaborador.salario?.toString() || '',
        formaPagamento: colaborador.formaPagamento || 'pix',
        pixTipoChave: colaborador.pixTipoChave || 'cpf',
        pixChave: colaborador.pixChave || '',
        banco: colaborador.banco || '',
        outroBanco: colaborador.outroBanco || '',
        agencia: colaborador.agencia || '',
        conta: colaborador.conta || '',
        frequenciaPagamento: colaborador.frequenciaPagamento || 'mensal',
        liderancaId: colaborador.liderancaId || '',
        observacao: colaborador.observacao || '',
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const now = new Date().toISOString();
    const salarioNum = formData.salario ? parseFloat(formData.salario.replace(/[^\d,]/g, '').replace(',', '.')) : undefined;

    if (editingColaborador) {
      const updated: Colaborador = {
        ...editingColaborador,
        ...formData,
        salario: salarioNum,
        updatedAt: now,
      };
      db.update('colaboradores', editingColaborador.id, updated);
      db.addLog(user?.id || '', user?.username || '', 'EDITAR_COLABORADOR', `Colaborador editado: ${formData.name}`);
      toast.success('Colaborador atualizado!');
    } else {
      const newColaborador: Colaborador = {
        id: Date.now().toString(),
        ...formData,
        salario: salarioNum,
        createdAt: now,
        updatedAt: now,
      };
      db.create('colaboradores', newColaborador);
      db.addLog(user?.id || '', user?.username || '', 'CRIAR_COLABORADOR', `Colaborador criado: ${formData.name}`);
      toast.success('Colaborador cadastrado!');
    }

    setColaboradores(db.read('colaboradores'));
    setShowModal(false);
    resetForm();
  };

  const handleDelete = (colaborador: Colaborador) => {
    if (window.confirm(`Deseja excluir ${colaborador.name}?`)) {
      db.delete('colaboradores', colaborador.id);
      db.addLog(user?.id || '', user?.username || '', 'EXCLUIR_COLABORADOR', `Colaborador excluído: ${colaborador.name}`);
      setColaboradores(db.read('colaboradores'));
      toast.success('Colaborador excluído!');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-orange-600 rounded-lg flex items-center justify-center">
            <Briefcase className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Colaboradores</h1>
            <p className="text-gray-600">Gerencie colaboradores e equipe</p>
          </div>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-orange-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-orange-700 transition-all shadow-lg"
        >
          <Plus size={20} />
          Novo Colaborador
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-md p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar colaborador..."
            className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
          />
        </div>
      </div>

      {/* List */}
      <div className="grid gap-4">
        {filteredColaboradores.map(colaborador => (
          <div key={colaborador.id} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex gap-4">
                <div className="w-16 h-16 bg-orange-100 rounded-lg flex items-center justify-center text-orange-600 font-bold text-xl">
                  {colaborador.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">{colaborador.name}</h3>
                  <p className="text-sm text-gray-600">CPF: {colaborador.cpf}</p>
                  {colaborador.salario && (
                    <p className="text-sm text-green-600 font-medium flex items-center gap-1 mt-1">
                      <DollarSign size={14} />
                      R$ {colaborador.salario.toFixed(2)}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleOpenModal(colaborador)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Edit size={18} />
                </button>
                <button
                  onClick={() => handleDelete(colaborador)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl my-8">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between rounded-t-xl">
              <h2 className="text-xl font-bold">{editingColaborador ? 'Editar' : 'Novo'} Colaborador</h2>
              <button onClick={() => { setShowModal(false); resetForm(); }} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
              {/* Dados Pessoais */}
              <div>
                <h3 className="font-bold mb-4 pb-2 border-b">Dados Pessoais</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-2">Nome *</label>
                    <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500" required />
                  </div>
                  <div><label className="block text-sm font-medium mb-2">CPF *</label><input type="text" value={formData.cpf} onChange={(e) => setFormData({...formData, cpf: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500" required /></div>
                  <div><label className="block text-sm font-medium mb-2">RG</label><input type="text" value={formData.rg} onChange={(e) => setFormData({...formData, rg: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500" /></div>
                  <div><label className="block text-sm font-medium mb-2">Título Eleitor</label><input type="text" value={formData.tituloEleitor} onChange={(e) => setFormData({...formData, tituloEleitor: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500" /></div>
                  <div><label className="block text-sm font-medium mb-2">Zona</label><input type="text" value={formData.zona} onChange={(e) => setFormData({...formData, zona: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500" /></div>
                  <div><label className="block text-sm font-medium mb-2">Seção</label><input type="text" value={formData.secao} onChange={(e) => setFormData({...formData, secao: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500" /></div>
                </div>
              </div>

              {/* Endereço */}
              <div>
                <h3 className="font-bold mb-4 pb-2 border-b">Endereço</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">CEP</label>
                    <div className="flex gap-2">
                      <input type="text" value={formData.cep} onChange={(e) => setFormData({...formData, cep: e.target.value})} className="flex-1 px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500" />
                      <button type="button" onClick={handleBuscarCep} disabled={loadingCep} className="px-4 bg-orange-600 text-white rounded-lg hover:bg-orange-700">{loadingCep ? '...' : 'Buscar'}</button>
                    </div>
                  </div>
                  <div className="md:col-span-2"><label className="block text-sm font-medium mb-2">Rua</label><input type="text" value={formData.rua} onChange={(e) => setFormData({...formData, rua: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500" /></div>
                  <div><label className="block text-sm font-medium mb-2">Número</label><input type="text" value={formData.numero} onChange={(e) => setFormData({...formData, numero: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500" /></div>
                  <div className="md:col-span-2"><label className="block text-sm font-medium mb-2">Complemento</label><input type="text" value={formData.complemento} onChange={(e) => setFormData({...formData, complemento: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500" /></div>
                  <div><label className="block text-sm font-medium mb-2">Bairro</label><input type="text" value={formData.bairro} onChange={(e) => setFormData({...formData, bairro: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500" /></div>
                  <div><label className="block text-sm font-medium mb-2">Cidade</label><input type="text" value={formData.cidade} onChange={(e) => setFormData({...formData, cidade: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500" /></div>
                  <div><label className="block text-sm font-medium mb-2">Estado</label><input type="text" value={formData.estado} onChange={(e) => setFormData({...formData, estado: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500" maxLength={2} /></div>
                </div>
              </div>

              {/* Contato */}
              <div>
                <h3 className="font-bold mb-4 pb-2 border-b">Contato</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className="block text-sm font-medium mb-2">Telefone</label><input type="tel" value={formData.telefone} onChange={(e) => setFormData({...formData, telefone: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500" /></div>
                  <div><label className="block text-sm font-medium mb-2">Email</label><input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500" /></div>
                </div>
              </div>

              {/* Financeiro */}
              <div>
                <h3 className="font-bold mb-4 pb-2 border-b flex items-center gap-2"><DollarSign size={20} />Dados Financeiros</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className="block text-sm font-medium mb-2">Salário</label><input type="text" value={formData.salario} onChange={(e) => setFormData({...formData, salario: e.target.value})} placeholder="R$ 0,00" className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500" /></div>
                  <div><label className="block text-sm font-medium mb-2">Frequência</label><select value={formData.frequenciaPagamento} onChange={(e) => setFormData({...formData, frequenciaPagamento: e.target.value as any})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500"><option value="diario">Diário</option><option value="semanal">Semanal</option><option value="mensal">Mensal</option></select></div>
                  <div className="md:col-span-2"><label className="block text-sm font-medium mb-2">Forma de Pagamento</label><select value={formData.formaPagamento} onChange={(e) => setFormData({...formData, formaPagamento: e.target.value as any})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500"><option value="pix">PIX</option><option value="transferencia">Transferência Bancária</option></select></div>
                  {formData.formaPagamento === 'pix' ? (
                    <>
                      <div><label className="block text-sm font-medium mb-2">Tipo de Chave PIX</label><select value={formData.pixTipoChave} onChange={(e) => setFormData({...formData, pixTipoChave: e.target.value as any})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500"><option value="cpf">CPF</option><option value="email">Email</option><option value="telefone">Telefone</option><option value="aleatoria">Chave Aleatória</option></select></div>
                      <div><label className="block text-sm font-medium mb-2">Chave PIX</label><input type="text" value={formData.pixChave} onChange={(e) => setFormData({...formData, pixChave: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500" /></div>
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="block text-sm font-medium mb-2">Banco</label>
                        <select 
                          value={formData.banco} 
                          onChange={(e) => setFormData({...formData, banco: e.target.value, outroBanco: e.target.value === 'Outro' ? formData.outroBanco : ''})} 
                          className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500"
                        >
                          <option value="">Selecione</option>
                          {bancos.map(b => <option key={b} value={b}>{b}</option>)}
                        </select>
                      </div>
                      {formData.banco === 'Outro' && (
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium mb-2">Qual banco?</label>
                          <input 
                            type="text" 
                            value={formData.outroBanco} 
                            onChange={(e) => setFormData({...formData, outroBanco: e.target.value})} 
                            placeholder="Digite o nome do banco" 
                            className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500" 
                          />
                        </div>
                      )}
                      <div><label className="block text-sm font-medium mb-2">Agência</label><input type="text" value={formData.agencia} onChange={(e) => setFormData({...formData, agencia: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500" /></div>
                      <div><label className="block text-sm font-medium mb-2">Conta</label><input type="text" value={formData.conta} onChange={(e) => setFormData({...formData, conta: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500" /></div>
                    </>
                  )}
                </div>
              </div>

              {/* Liderança e Obs */}
              <div>
                <h3 className="font-bold mb-4 pb-2 border-b">Informações Adicionais</h3>
                <div className="space-y-4">
                  <div><label className="block text-sm font-medium mb-2">Liderança</label><select value={formData.liderancaId} onChange={(e) => setFormData({...formData, liderancaId: e.target.value})} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500"><option value="">Selecione</option>{liderancas.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}</select></div>
                  <div><label className="block text-sm font-medium mb-2">Observações</label><textarea value={formData.observacao} onChange={(e) => setFormData({...formData, observacao: e.target.value})} rows={4} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500"></textarea></div>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <button type="button" onClick={() => { setShowModal(false); resetForm(); }} className="flex-1 px-6 py-3 border rounded-lg hover:bg-gray-50">Cancelar</button>
                <button type="submit" className="flex-1 bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 shadow-lg">{editingColaborador ? 'Salvar' : 'Cadastrar'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}