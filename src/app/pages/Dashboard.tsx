import { Link } from 'react-router';
import { 
  Calendar, 
  TestTube, 
  Users, 
  Briefcase, 
  Building2, 
  UserCircle,
  Search,
  BarChart3,
  TrendingUp,
  Activity
} from 'lucide-react';
import { db } from '../services/database';
import logo from '../../imports/e1161e3d-cc6c-43fc-b9e9-64427b7d2484-removebg-preview.png';

export function Dashboard() {
  const agendamentos = db.read('agendamentos');
  const pacientes = db.read('patients');
  const unidades = db.read('unidades');
  const colaboradores = db.read('colaboradores');

  const hoje = new Date().toISOString().split('T')[0];
  const agendamentosHoje = agendamentos.filter(a => a.data === hoje);

  const cards = [
    {
      icon: Calendar,
      title: 'Agendar Consulta',
      description: 'Cadastre um novo agendamento de consulta médica',
      color: 'bg-blue-600',
      hoverColor: 'hover:bg-blue-700',
      link: '/agendar-consulta'
    },
    {
      icon: TestTube,
      title: 'Agendar Exame',
      description: 'Cadastre um novo agendamento de exame',
      color: 'bg-green-600',
      hoverColor: 'hover:bg-green-700',
      link: '/agendar-exame'
    },
    {
      icon: Users,
      title: 'Pacientes',
      description: 'Gerencie o cadastro de pacientes',
      color: 'bg-purple-600',
      hoverColor: 'hover:bg-purple-700',
      link: '/pacientes'
    },
    {
      icon: Briefcase,
      title: 'Colaboradores',
      description: 'Gerencie colaboradores e equipe',
      color: 'bg-orange-600',
      hoverColor: 'hover:bg-orange-700',
      link: '/colaboradores'
    },
    {
      icon: UserCircle,
      title: 'Usuários',
      description: 'Gerencie usuários do sistema',
      color: 'bg-indigo-600',
      hoverColor: 'hover:bg-indigo-700',
      link: '/usuarios'
    },
    {
      icon: Activity,
      title: 'Médicos',
      description: 'Cadastro de médicos',
      color: 'bg-teal-600',
      hoverColor: 'hover:bg-teal-700',
      link: '/medicos'
    },
    {
      icon: Building2,
      title: 'Unidades',
      description: 'Gerencie unidades de atendimento',
      color: 'bg-indigo-600',
      hoverColor: 'hover:bg-indigo-700',
      link: '/unidades'
    },
    {
      icon: UserCircle,
      title: 'Lideranças',
      description: 'Cadastro de lideranças comunitárias',
      color: 'bg-pink-600',
      hoverColor: 'hover:bg-pink-700',
      link: '/liderancas'
    },
    {
      icon: Search,
      title: 'Consultar Agendamentos',
      description: 'Visualize e gerencie todos os agendamentos',
      color: 'bg-cyan-600',
      hoverColor: 'hover:bg-cyan-700',
      link: '/agendamentos'
    },
    {
      icon: BarChart3,
      title: 'Relatórios',
      description: 'Gere relatórios completos e detalhados',
      color: 'bg-teal-600',
      hoverColor: 'hover:bg-teal-700',
      link: '/relatorios'
    },
  ];

  const stats = [
    {
      icon: Activity,
      label: 'Agendamentos Hoje',
      value: agendamentosHoje.length,
      color: 'text-blue-600',
      bg: 'bg-blue-50'
    },
    {
      icon: Users,
      label: 'Total de Pacientes',
      value: pacientes.length,
      color: 'text-purple-600',
      bg: 'bg-purple-50'
    },
    {
      icon: Building2,
      label: 'Unidades Ativas',
      value: unidades.length,
      color: 'text-green-600',
      bg: 'bg-green-50'
    },
    {
      icon: TrendingUp,
      label: 'Total Agendamentos',
      value: agendamentos.length,
      color: 'text-orange-600',
      bg: 'bg-orange-50'
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <img src={logo} alt="Logo Felipinho Ravis" className="h-24 w-auto object-contain mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Bem-vindo ao Sistema de Agendamentos Médicos
        </h1>
        <p className="text-gray-600 text-lg">
          Gerencie consultas, exames e pacientes de forma profissional e organizada
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow duration-200"
            >
              <div className="flex items-center gap-4">
                <div className={`${stat.bg} p-3 rounded-lg`}>
                  <Icon className={stat.color} size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-600">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Link
              key={index}
              to={card.link}
              className="group"
            >
              <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition-all duration-200 hover:-translate-y-1 h-full">
                <div className={`${card.color} ${card.hoverColor} w-14 h-14 rounded-xl flex items-center justify-center mb-4 transition-colors duration-200 shadow-md`}>
                  <Icon className="text-white" size={28} />
                </div>
                <h3 className="font-bold text-gray-900 mb-2 text-lg">
                  {card.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {card.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Info Footer */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-8 text-white shadow-lg">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Sistema 100% Funcional</h2>
          <p className="text-blue-100">
            Todos os dados são armazenados localmente no seu navegador. 
            Utilize o menu lateral ou os cards acima para navegar pelo sistema.
          </p>
        </div>
      </div>
    </div>
  );
}