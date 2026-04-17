// Sistema de Banco de Dados Local (localStorage)
// Simula um banco SQLite no navegador

export interface User {
  id: string;
  username: string;
  password: string;
  name: string;
  role: 'admin' | 'user' | 'viewer';
  profiles: ('admin' | 'user' | 'viewer')[]; // Perfis que o usuário possui
  colaboradorId?: string; // Referência ao colaborador
  createdAt: string;
}

export interface Patient {
  id: string;
  name: string;
  cpf: string;
  cns?: string;
  ser?: string;
  tituloEleitor?: string;
  zona?: string;
  secao?: string;
  telefone?: string;
  whatsapp?: boolean;
  cep?: string;
  rua?: string;
  bairro?: string;
  cidade?: string;
  estado?: string;
  numero?: string;
  complemento?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Colaborador {
  id: string;
  name: string;
  cpf: string;
  rg?: string;
  tituloEleitor?: string;
  zona?: string;
  secao?: string;
  foto?: string;
  cep?: string;
  rua?: string;
  bairro?: string;
  cidade?: string;
  estado?: string;
  numero?: string;
  complemento?: string;
  telefone?: string;
  whatsapp?: boolean;
  email?: string;
  salario?: number;
  formaPagamento?: 'pix' | 'transferencia';
  pixTipoChave?: 'cpf' | 'email' | 'telefone' | 'aleatoria';
  pixChave?: string;
  banco?: string;
  outroBanco?: string; // Campo para quando seleciona "Outro"
  agencia?: string;
  conta?: string;
  frequenciaPagamento?: 'diario' | 'semanal' | 'mensal';
  liderancaId?: string;
  observacao?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Unidade {
  id: string;
  name: string;
  codigo: string;
  cep?: string;
  rua?: string;
  bairro?: string;
  cidade?: string;
  estado?: string;
  numero?: string;
  complemento?: string;
  mapaUrl?: string;
  especialidades: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Lideranca {
  id: string;
  name: string;
  bairro?: string;
  cidade?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Agendamento {
  id: string;
  protocolo: string;
  tipo: 'consulta' | 'exame';
  pacienteId: string;
  unidadeId: string;
  especialidade?: string;
  tipoConsulta?: string;
  tipoExame?: string;
  data: string;
  hora: string;
  medico?: string;
  liderancaId?: string;
  status: 'agendado' | 'confirmado' | 'cancelado' | 'realizado';
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface TipoConsulta {
  id: string;
  nome: string;
  descricao?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TipoExame {
  id: string;
  nome: string;
  descricao?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Medico {
  id: string;
  nome: string;
  crm: string;
  especialidade: string;
  telefone?: string;
  email?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Log {
  id: string;
  userId: string;
  username: string;
  action: string;
  details: string;
  timestamp: string;
}

class Database {
  private getItem<T>(key: string): T[] {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  private setItem<T>(key: string, data: T[]): void {
    localStorage.setItem(key, JSON.stringify(data));
  }

  // Inicialização
  init(): void {
    const users = this.getItem<User>('users');
    if (users.length === 0) {
      // Usuário inicial
      this.setItem<User>('users', [{
        id: '1',
        username: 'THIAGO.152745',
        password: 'THIAGO.152745',
        name: 'Thiago (Admin)',
        role: 'admin',
        profiles: ['admin', 'user', 'viewer'],
        createdAt: new Date().toISOString()
      }]);
    } else {
      // Migrar usuários antigos para ter profiles
      const updated = users.map(u => {
        if (!u.profiles) {
          return {
            ...u,
            profiles: u.role === 'admin' ? ['admin', 'user', 'viewer'] : ['user']
          };
        }
        return u;
      });
      this.setItem<User>('users', updated);
    }

    // Inicializar outras tabelas
    if (!localStorage.getItem('patients')) this.setItem<Patient>('patients', []);
    if (!localStorage.getItem('colaboradores')) this.setItem<Colaborador>('colaboradores', []);
    if (!localStorage.getItem('unidades')) this.setItem<Unidade>('unidades', []);
    if (!localStorage.getItem('liderancas')) this.setItem<Lideranca>('liderancas', []);
    if (!localStorage.getItem('agendamentos')) this.setItem<Agendamento>('agendamentos', []);
    if (!localStorage.getItem('logs')) this.setItem<Log>('logs', []);
    if (!localStorage.getItem('tiposConsulta')) this.setItem<TipoConsulta>('tiposConsulta', []);
    if (!localStorage.getItem('tiposExame')) this.setItem<TipoExame>('tiposExame', []);
    if (!localStorage.getItem('medicos')) this.setItem<Medico>('medicos', []);
  }

  // CRUD Genérico
  create<T extends { id: string }>(table: string, item: T): T {
    const items = this.getItem<T>(table);
    items.push(item);
    this.setItem(table, items);
    return item;
  }

  read<T>(table: string): T[] {
    return this.getItem<T>(table);
  }

  update<T extends { id: string }>(table: string, id: string, updates: Partial<T>): T | null {
    const items = this.getItem<T>(table);
    const index = items.findIndex((item: any) => item.id === id);
    if (index === -1) return null;
    items[index] = { ...items[index], ...updates };
    this.setItem(table, items);
    return items[index];
  }

  delete<T extends { id: string }>(table: string, id: string): boolean {
    const items = this.getItem<T>(table);
    const filtered = items.filter((item: any) => item.id !== id);
    if (filtered.length === items.length) return false;
    this.setItem(table, filtered);
    return true;
  }

  findById<T extends { id: string }>(table: string, id: string): T | null {
    const items = this.getItem<T>(table);
    return items.find((item: any) => item.id === id) || null;
  }

  // Logs
  addLog(userId: string, username: string, action: string, details: string): void {
    const log: Log = {
      id: Date.now().toString(),
      userId,
      username,
      action,
      details,
      timestamp: new Date().toISOString()
    };
    this.create('logs', log);
  }

  // Backup
  exportData(): string {
    const data = {
      users: this.read('users'),
      patients: this.read('patients'),
      colaboradores: this.read('colaboradores'),
      unidades: this.read('unidades'),
      liderancas: this.read('liderancas'),
      agendamentos: this.read('agendamentos'),
      logs: this.read('logs'),
      tiposConsulta: this.read('tiposConsulta'),
      tiposExame: this.read('tiposExame'),
      medicos: this.read('medicos'),
      exportDate: new Date().toISOString()
    };
    return JSON.stringify(data, null, 2);
  }

  importData(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);
      if (data.users) this.setItem('users', data.users);
      if (data.patients) this.setItem('patients', data.patients);
      if (data.colaboradores) this.setItem('colaboradores', data.colaboradores);
      if (data.unidades) this.setItem('unidades', data.unidades);
      if (data.liderancas) this.setItem('liderancas', data.liderancas);
      if (data.agendamentos) this.setItem('agendamentos', data.agendamentos);
      if (data.logs) this.setItem('logs', data.logs);
      if (data.tiposConsulta) this.setItem('tiposConsulta', data.tiposConsulta);
      if (data.tiposExame) this.setItem('tiposExame', data.tiposExame);
      if (data.medicos) this.setItem('medicos', data.medicos);
      return true;
    } catch (error) {
      console.error('Erro ao importar dados:', error);
      return false;
    }
  }

  // Gerar protocolo único
  generateProtocolo(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `${year}${month}${day}${random}`;
  }
}

export const db = new Database();