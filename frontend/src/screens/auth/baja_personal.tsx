import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authService } from '../../services/auth_services.js'
import type { BajaPersonalError, PersonalBaja } from '../../services/auth_services.js'
import './baja_personal.css'

type Aviso = {
  tipo: 'success' | 'error'
  texto: string
}

type Dialogo =
  | { tipo: 'pendientes', persona: PersonalBaja, pendientes: string[] }
  | { tipo: 'confirmar', persona: PersonalBaja }

function nombreCompleto(persona: PersonalBaja) {
  return `${persona.nombre} ${persona.apellido_p} ${persona.apellido_m}`.trim()
}

export default function BajaPersonalScreen() {
  const navigate = useNavigate()
  const [personal, setPersonal] = useState<PersonalBaja[]>([])
  const [cargando, setCargando] = useState(true)
  const [aviso, setAviso] = useState<Aviso | null>(null)
  const [dialogo, setDialogo] = useState<Dialogo | null>(null)
  const [procesando, setProcesando] = useState(false)

  useEffect(() => {
    let montado = true
    authService.VerPersonalBaja()
      .then((resultado) => {
        if (montado) setPersonal(resultado)
      })
      .catch((error: unknown) => {
        if (montado) {
          setAviso({
            tipo: 'error',
            texto: error instanceof Error ? error.message : 'No fue posible cargar el personal.',
          })
        }
      })
      .finally(() => {
        if (montado) setCargando(false)
      })

    return () => {
      montado = false
    }
  }, [])

  useEffect(() => {
    if (!dialogo) return
    function cerrarConEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !procesando) setDialogo(null)
    }
    window.addEventListener('keydown', cerrarConEscape)
    return () => window.removeEventListener('keydown', cerrarConEscape)
  }, [dialogo, procesando])

  function solicitarBaja(persona: PersonalBaja) {
    setAviso(null)
    if (persona.pendientes.length > 0) {
      setDialogo({ tipo: 'pendientes', persona, pendientes: persona.pendientes })
      return
    }
    setDialogo({ tipo: 'confirmar', persona })
  }

  async function confirmarBaja(persona: PersonalBaja) {
    setProcesando(true)
    try {
      const resultado = await authService.DarDeBajaPersonal(persona.id_personal)
      setPersonal((actual) => actual.filter((p) => p.id_personal !== persona.id_personal))
      setDialogo(null)
      setAviso({
        tipo: 'success',
        texto: `${nombreCompleto(persona)}: ${resultado.message ?? 'dado de baja del sistema.'}`,
      })
    } catch (error) {
      const pendientes = (error as BajaPersonalError).pendientes ?? []
      if (pendientes.length > 0) {
        setDialogo({ tipo: 'pendientes', persona, pendientes })
        setPersonal((actual) => actual.map((p) => (
          p.id_personal === persona.id_personal ? { ...p, pendientes } : p
        )))
      } else {
        setDialogo(null)
        setAviso({
          tipo: 'error',
          texto: error instanceof Error ? error.message : 'No fue posible dar de baja al personal.',
        })
      }
    } finally {
      setProcesando(false)
    }
  }

  return (
    <main className="baja-personal-page">
      <header className="baja-personal-topbar">
        <a className="baja-personal-brand" href="#inicio" onClick={(event) => event.preventDefault()}>
          <span className="baja-personal-brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
          <span>SIGSA</span>
        </a>
        <div className="baja-personal-topbar-meta">
          <span className="baja-personal-topbar-dot" aria-hidden="true" />
          <span>Gestión de personal</span>
        </div>
      </header>

      <section className="baja-personal-content" id="inicio">
        <button className="baja-personal-back" type="button" onClick={() => navigate('/home')}>
          <span aria-hidden="true">←</span> Volver al inicio
        </button>

        <div className="baja-personal-heading">
          <span className="baja-personal-eyebrow">PERSONAL · SIGSA</span>
          <h1>Dar de baja personal</h1>
          <p>
            Consulta el personal a tu cargo y da de baja del sistema a quien ya no forme parte del equipo.
            Solo se puede dar de baja a personal sin salidas, comisiones ni trámites pendientes.
          </p>
        </div>

        {aviso && (
          <p
            className={`baja-personal-notice baja-personal-notice-${aviso.tipo}`}
            role={aviso.tipo === 'error' ? 'alert' : 'status'}
          >
            <span aria-hidden="true">{aviso.tipo === 'success' ? '✓' : '!'}</span>
            {aviso.texto}
          </p>
        )}

        {cargando ? (
          <div className="baja-personal-status">Cargando personal…</div>
        ) : personal.length === 0 ? (
          <div className="baja-personal-empty">
            <h2>No hay personal activo</h2>
            <p>No tienes personal activo a tu cargo que pueda darse de baja.</p>
          </div>
        ) : (
          <ul className="baja-personal-list">
            {personal.map((persona) => (
              <li key={persona.id_personal} className="baja-personal-item">
                <div className="baja-personal-info">
                  <h2>{nombreCompleto(persona)}</h2>
                  <p>
                    {persona.puesto_nombre ?? 'Sin puesto'}
                    {persona.area_nombre ? ` · ${persona.area_nombre}` : ''}
                  </p>
                  <p className="baja-personal-contact">
                    {persona.correo}
                    {persona.cisco ? ` · Cisco ${persona.cisco}` : ''}
                  </p>
                  {persona.pendientes.length > 0 && (
                    <span className="baja-personal-badge">Con trámites pendientes</span>
                  )}
                </div>
                <button
                  type="button"
                  className="baja-personal-action"
                  onClick={() => solicitarBaja(persona)}
                >
                  Dar de baja
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer className="baja-personal-footer">
        <span>© SIGSA</span>
        <span>Sistema de gestión de servicios administrativos</span>
      </footer>

      {dialogo && (
        <div
          className="baja-personal-overlay"
          onClick={() => { if (!procesando) setDialogo(null) }}
        >
          <div
            className="baja-personal-dialog"
            role={dialogo.tipo === 'pendientes' ? 'alertdialog' : 'dialog'}
            aria-modal="true"
            aria-labelledby="baja-personal-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            {dialogo.tipo === 'pendientes' ? (
              <>
                <span className="baja-personal-dialog-icon baja-personal-dialog-icon-warning" aria-hidden="true">!</span>
                <h2 id="baja-personal-dialog-title">No se puede dar de baja</h2>
                <p>
                  <strong>{nombreCompleto(dialogo.persona)}</strong> tiene trámites pendientes.
                  Deben concluirse antes de darlo de baja:
                </p>
                <ul className="baja-personal-dialog-list">
                  {dialogo.pendientes.map((pendiente) => <li key={pendiente}>{pendiente}</li>)}
                </ul>
                <div className="baja-personal-dialog-actions">
                  <button type="button" className="baja-personal-dialog-primary" onClick={() => setDialogo(null)} autoFocus>
                    Entendido
                  </button>
                </div>
              </>
            ) : (
              <>
                <span className="baja-personal-dialog-icon" aria-hidden="true">?</span>
                <h2 id="baja-personal-dialog-title">Confirmar baja</h2>
                <p>
                  ¿Seguro que deseas dar de baja a <strong>{nombreCompleto(dialogo.persona)}</strong>?
                  Ya no podrá iniciar sesión en SIGSA.
                </p>
                <div className="baja-personal-dialog-actions">
                  <button
                    type="button"
                    className="baja-personal-dialog-secondary"
                    onClick={() => setDialogo(null)}
                    disabled={procesando}
                    autoFocus
                  >
                    No, cancelar
                  </button>
                  <button
                    type="button"
                    className="baja-personal-dialog-danger"
                    onClick={() => confirmarBaja(dialogo.persona)}
                    disabled={procesando}
                  >
                    {procesando ? 'Dando de baja…' : 'Sí, dar de baja'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  )
}
