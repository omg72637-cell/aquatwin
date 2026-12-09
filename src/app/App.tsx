import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { CampusScreen } from '../features/aquatwin/screens/CampusScreen'
import { DashboardScreen } from '../features/aquatwin/screens/DashboardScreen'
import { ImpactReportScreen } from '../features/aquatwin/screens/ImpactReportScreen'
import { ResourceControlScreen } from '../features/aquatwin/screens/ResourceControlScreen'
import { ScenarioLabScreen } from '../features/aquatwin/screens/ScenarioLabScreen'
import { WaterCalculatorScreen } from '../features/aquatwin/screens/WaterCalculatorScreen'
import { useAquaTwin } from '../hooks/useAquaTwin'
import { AquaTwinProvider } from './AppContext'

function ShellWithRoutes() {
  const { campus, weatherState } = useAquaTwin()

  return (
    <AppShell
      campusName={campus.name}
      locationName={campus.locationName}
      weatherSourceMode={weatherState.sourceMode}
    >
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardScreen />} />
        <Route path="/campus" element={<CampusScreen />} />
        <Route path="/water" element={<WaterCalculatorScreen />} />
        <Route path="/scenarios" element={<ScenarioLabScreen />} />
        <Route path="/report" element={<ImpactReportScreen />} />
        <Route path="/resource-control" element={<ResourceControlScreen />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AppShell>
  )
}

export function AppRoutes() {
  return (
    <AquaTwinProvider>
      <ShellWithRoutes />
    </AquaTwinProvider>
  )
}

export function App() {
  return (
    <HashRouter>
      <AppRoutes />
    </HashRouter>
  )
}

export default App
