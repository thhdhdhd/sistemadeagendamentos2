import { createBrowserRouter, Navigate } from 'react-router';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { AgendarConsulta } from './pages/AgendarConsulta';
import { AgendarExame } from './pages/AgendarExame';
import { Pacientes } from './pages/Pacientes';
import { Colaboradores } from './pages/Colaboradores';
import { Usuarios } from './pages/Usuarios';
import { Medicos } from './pages/Medicos';
import { TiposConsulta } from './pages/TiposConsulta';
import { TiposExame } from './pages/TiposExame';
import { Unidades } from './pages/Unidades';
import { Liderancas } from './pages/Liderancas';
import { ConsultaAgendamentos } from './pages/ConsultaAgendamentos';
import { Relatorios } from './pages/Relatorios';
import { Configuracoes } from './pages/Configuracoes';
import { Logs } from './pages/Logs';
import { MainLayout } from './components/MainLayout';

export const router = createBrowserRouter([
  {
    path: '/login',
    Component: Login,
  },
  {
    path: '/',
    Component: MainLayout,
    children: [
      {
        index: true,
        Component: Dashboard,
      },
      {
        path: 'agendar-consulta',
        Component: AgendarConsulta,
      },
      {
        path: 'agendar-exame',
        Component: AgendarExame,
      },
      {
        path: 'pacientes',
        Component: Pacientes,
      },
      {
        path: 'colaboradores',
        Component: Colaboradores,
      },
      {
        path: 'usuarios',
        Component: Usuarios,
      },
      {
        path: 'medicos',
        Component: Medicos,
      },
      {
        path: 'tipos-consulta',
        Component: TiposConsulta,
      },
      {
        path: 'tipos-exame',
        Component: TiposExame,
      },
      {
        path: 'unidades',
        Component: Unidades,
      },
      {
        path: 'liderancas',
        Component: Liderancas,
      },
      {
        path: 'agendamentos',
        Component: ConsultaAgendamentos,
      },
      {
        path: 'relatorios',
        Component: Relatorios,
      },
      {
        path: 'configuracoes',
        Component: Configuracoes,
      },
      {
        path: 'logs',
        Component: Logs,
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);