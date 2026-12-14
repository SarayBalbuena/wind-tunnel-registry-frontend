import { Route, Routes } from 'react-router-dom';
import { DashboardTabs } from '@components/DashboardTabs/DashboardTabs.tsx';
import { Layout } from '@components/Layout/Layout.tsx';
import { ProtectedRoute } from '@components/ProtectedRoute.tsx';
import { DashboardDataProvider } from '@/context/DashboardDataContext/DashboardContext.tsx';
import {
  Dashboard,
  Data,
  FlightLog,
  Home,
  MagicLinkVerify,
  Payments,
  Stats,
} from './routes/lazyRoutes';

export const App = () => {
  return (
    <DashboardDataProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/auth/magic-link" element={<MagicLinkVerify />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardTabs />}>
              <Route element={<Dashboard />} path="/dashboard" />
              <Route element={<FlightLog />} path="/log" />
              <Route element={<Stats />} path="/stats" />
              <Route element={<Payments />} path="/payments" />
              <Route element={<Data />} path="/data" />
            </Route>
          </Route>
        </Route>
      </Routes>
    </DashboardDataProvider>
  );
};
