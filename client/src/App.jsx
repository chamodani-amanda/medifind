import { Navigate, Route, Routes } from 'react-router-dom'
import MedicineSearchPage from './components/MedicineSearchPage'
import MyReservationsPage from './pages/MyReservationsPage'
import PharmacistLoginPage from './pages/pharmacist/PharmacistLoginPage'
import PharmacistRegisterPage from './pages/pharmacist/PharmacistRegisterPage'
import PharmacistLayout from './pages/pharmacist/PharmacistLayout'
import RequirePharmacist from './pages/pharmacist/RequirePharmacist'
import StockManagerPage from './pages/pharmacist/StockManagerPage'
import PharmacyDetailsPage from './pages/pharmacist/PharmacyDetailsPage'
import PharmacistReservationsPage from './pages/pharmacist/ReservationsPage'
import PublicLayout from './layouts/PublicLayout'
import AuthLayout from './layouts/AuthLayout'

function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<MedicineSearchPage />} />
        <Route path="/reservations" element={<MyReservationsPage />} />
      </Route>

      <Route element={<AuthLayout />}>
        <Route path="/pharmacist/login" element={<PharmacistLoginPage />} />
        <Route path="/pharmacist/register" element={<PharmacistRegisterPage />} />
      </Route>

      <Route
        path="/pharmacist"
        element={
          <RequirePharmacist>
            <PharmacistLayout />
          </RequirePharmacist>
        }
      >
        <Route index element={<Navigate to="stock" replace />} />
        <Route path="stock" element={<StockManagerPage />} />
        <Route path="details" element={<PharmacyDetailsPage />} />
        <Route path="reservations" element={<PharmacistReservationsPage />} />
      </Route>
    </Routes>
  )
}

export default App
