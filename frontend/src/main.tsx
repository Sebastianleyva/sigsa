import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './index.css'
import LoginScreen from './screens/auth/login.tsx'
import App from './screens/home.tsx'
import CrearSalida from './screens/salidas/crear_salida.tsx'
import SalidasHome from './screens/salidas/salidas_home.tsx'
import VerHistorialPersonal from './screens/salidas/ver_historial_personal.tsx'
import Ver_Salidas_Pendientes from './screens/salidas/ver_salidas_pendientes.tsx'
import Ver_Salidas_En_Curso from './screens/salidas/ver_salidas_en_curso.tsx'
import VerHistorial from './screens/salidas/ver_historial.tsx'
import RegistrarScreen from './screens/auth/registrar.tsx'
import CambiarContrasenaScreen from './screens/auth/cambiar_contrasena.tsx'
import BajaPersonalScreen from './screens/auth/baja_personal.tsx'
import MantenimientoHome, { MantenimientoDestino } from './screens/mantenimiento/mantenimiento_home.tsx'
import CalendarioMantenimiento from './screens/mantenimiento/calendario_mantenimiento.tsx'
import ServiciosMantenimiento from './screens/mantenimiento/servicios_mantenimiento.tsx'
import CodigosContablesMantenimiento from './screens/mantenimiento/codigos_contables_mantenimiento.tsx'
import MantenimientosEnCurso from './screens/mantenimiento/mantenimientos_en_curso.tsx'
import ConcluirMantenimiento from './screens/mantenimiento/concluir_mantenimiento.tsx'
import HistorialReportesMantenimiento from './screens/mantenimiento/historial_reportes.tsx'
import RequisicionesMantenimiento from './screens/mantenimiento/requisiciones_mantenimiento.tsx'
import CrearRequisicionMantenimiento from './screens/mantenimiento/crear_requisicion_mantenimiento.tsx'
import HistorialRequisicionesMantenimiento from './screens/mantenimiento/historial_requisiciones.tsx'
import ReportarIncidencia from './screens/mantenimiento/reportar_incidencia.tsx'
import VerIncidenciasMantenimiento from './screens/mantenimiento/ver_incidencias.tsx'
import ComisionesHome from './screens/comisiones/comisiones_home.tsx'
import CrearSolicitudComision from './screens/comisiones/crear_solicitud_comision.tsx'
import SolicitudesSinComision from './screens/comisiones/solicitudes_sin_comision.tsx'
import CrearComision from './screens/comisiones/crear_comision.tsx'
import ComisionesPendientes from './screens/comisiones/comisiones_pendientes.tsx'
import AsignarComision from './screens/comisiones/asignar_comision.tsx'
import ComisionesEnCurso from './screens/comisiones/comisiones_en_curso.tsx'
import ComisionesProgramadas from './screens/comisiones/comisiones_programadas.tsx'
import SolicitudesViaticos from './screens/comisiones/solicitudes_viaticos.tsx'
import CrearSolicitudViaticos from './screens/comisiones/crear_solicitud_viaticos.tsx'
import VerSolicitudesViaticos from './screens/comisiones/ver_solicitudes_viaticos.tsx'
import InformesComision from './screens/comisiones/informes_comision.tsx'
import InformeComisionForm from './screens/comisiones/informe_comision_form.tsx'
import VerInformesComision from './screens/comisiones/ver_informes_comision.tsx'
import ReporteSoporteMantenimiento from './screens/comisiones/reporte_soporte_mantenimiento.tsx'
import OrdenServicio from './screens/comisiones/orden_servicio.tsx'


createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/home" element={<App />} />
        <Route path="/comisiones" element={<ComisionesHome />} />
        <Route path="/comisiones/solicitudes/crear" element={<CrearSolicitudComision />} />
        <Route path="/comisiones/crear" element={<SolicitudesSinComision />} />
        <Route path="/comisiones/crear/:id_solicitud" element={<CrearComision />} />
        <Route path="/comisiones/pendientes" element={<ComisionesPendientes />} />
        <Route path="/comisiones/pendientes/:id_comision/asignar" element={<AsignarComision />} />
        <Route path="/comisiones/programadas" element={<ComisionesProgramadas />} />
        <Route path="/comisiones/en-curso" element={<ComisionesEnCurso />} />
        <Route path="/comisiones/solicitudes-viaticos" element={<SolicitudesViaticos />} />
        <Route path="/comisiones/ver-solicitudes-viaticos" element={<VerSolicitudesViaticos />} />
        <Route path="/comisiones/informes" element={<InformesComision />} />
        <Route path="/comisiones/informes/:id_comision" element={<InformeComisionForm />} />
        <Route path="/comisiones/ver-informes-comision" element={<VerInformesComision />} />
        <Route
          path="/comisiones/solicitudes-viaticos/:id_comision/:id_personal/crear"
          element={<CrearSolicitudViaticos />}
        />
        <Route path="/comisiones/en-curso/:id_comision/reporte-soporte" element={<ReporteSoporteMantenimiento />} />
        <Route path="/comisiones/en-curso/:id_comision/orden-servicio" element={<OrdenServicio />} />
        <Route path="/mantenimiento" element={<MantenimientoHome />} />
        <Route path="/mantenimiento/calendario" element={<CalendarioMantenimiento />} />
        <Route path="/mantenimiento/servicios" element={<ServiciosMantenimiento />} />
        <Route path="/mantenimiento/codigos-contables" element={<CodigosContablesMantenimiento />} />
        <Route path="/mantenimiento/reportes/en-curso" element={<MantenimientosEnCurso />} />
        <Route path="/mantenimiento/reportes/historial" element={<HistorialReportesMantenimiento />} />
        <Route path="/mantenimiento/reportes/:id_reporte/concluir" element={<ConcluirMantenimiento />} />
        <Route path="/mantenimiento/requisiciones" element={<RequisicionesMantenimiento />} />
        <Route path="/mantenimiento/requisiciones/historial" element={<HistorialRequisicionesMantenimiento />} />
        <Route path="/mantenimiento/requisiciones/:id_reporte" element={<CrearRequisicionMantenimiento />} />
        <Route path="/mantenimiento/incidencias/crear" element={<ReportarIncidencia />} />
        <Route path="/mantenimiento/incidencias" element={<VerIncidenciasMantenimiento />} />
        <Route path="/mantenimiento/*" element={<MantenimientoDestino />} />
        <Route path="/salidas" element={<SalidasHome />} />
        <Route path="/salidas/crear" element={<CrearSalida />} />
        <Route path="/salidas/historial" element={<VerHistorialPersonal />} />
        <Route path="/salidas/pendientes" element={<Ver_Salidas_Pendientes />} />
        <Route path="/salidas/en-curso" element={<Ver_Salidas_En_Curso />} />
        <Route path="/salidas/historial-general" element={<VerHistorial />} />
        <Route path="/registrarse" element={<RegistrarScreen />} />
        <Route path="/cambiar-contrasena" element={<CambiarContrasenaScreen />} />
        <Route path="/baja-personal" element={<BajaPersonalScreen />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
