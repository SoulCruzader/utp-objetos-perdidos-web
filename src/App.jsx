import { Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import Layout from './components/Layout.jsx'
import Inicio from './pages/Inicio.jsx'
import BuscarObjetos from './pages/BuscarObjetos.jsx'
import ReportarObjeto from './pages/ReportarObjeto.jsx'
import DetalleObjeto from './pages/DetalleObjeto.jsx'
import Acceso from './pages/Acceso.jsx'
import './App.css'

function NoEncontrado() {
  return <section className="page-section"><h1>Página no encontrada</h1><p>La dirección puede haber cambiado o no existir.</p><a className="button-link" href="/">Volver al inicio</a></section>
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Inicio />} />
          <Route path="/objetos" element={<BuscarObjetos />} />
          <Route path="/objetos/:id" element={<DetalleObjeto />} />
          <Route path="/reportar" element={<ReportarObjeto />} />
          <Route path="/acceso" element={<Acceso />} />
          <Route path="*" element={<NoEncontrado />} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}
