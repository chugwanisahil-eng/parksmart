import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import Dashboard from './pages/Dashboard';
import VehicleEntry from './pages/VehicleEntry';
import VehicleExit from './pages/VehicleExit';
import ParkingSlots from './pages/ParkingSlots';
import ParkedVehicles from './pages/ParkedVehicles';
import ParkingHistory from './pages/ParkingHistory';
import Earnings from './pages/Earnings';
import Settings from './pages/Settings';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="/entry" element={<VehicleEntry />} />
          <Route path="/exit" element={<VehicleExit />} />
          <Route path="/slots" element={<ParkingSlots />} />
          <Route path="/vehicles" element={<ParkedVehicles />} />
          <Route path="/history" element={<ParkingHistory />} />
          <Route path="/earnings" element={<Earnings />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
