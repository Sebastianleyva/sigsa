import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { authService } from '../../services/auth_services.js'
import type { OpcionesRegistroResponse } from '../../services/auth_services.js'
import './registrar.css'

type RegisterForm = {
    nombre: string,
    apellido_p: string,
    apellido_m: string,
    telefono: string,
    cisco: string,
    rfc: string,
    curp: string,
    correo: string,
    puesto: string,
    area: string,
    id_jefe: string,
    contrasena: string,
    confirmarContrasena: string
} 

type Notice = {
    kind: 'success' | 'error',
    text: string
}

const initialForm: RegisterForm = {
    nombre: '',
    apellido_p: '',
    apellido_m: '',
    telefono: '',
    cisco: '',
    rfc: '',
    curp: '',
    correo: '',
    puesto: '',
    area: '',
    id_jefe: '',
    contrasena: '',
    confirmarContrasena: '',
}

function RegistrarScreen() {
    const [form, setForm] = useState<RegisterForm>(initialForm)
    const [notice, setNotice] = useState<Notice | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [passwordVisible, setPasswordVisible] = useState(false)
    const [opciones, setOpciones] = useState<OpcionesRegistroResponse | null>(null)
    const [loadingOptions, setLoadingOptions] = useState(true)
    const [puestoError, setPuestoError] = useState<string | null>(null)
    const [permisoRecepcion, setPermisoRecepcion] = useState(false)
    // Solo el director y los subdirectores pueden otorgar el permiso de recepción.
    const puedeOtorgarRecepcion = [1, 2].includes(Number(authService.getUsuarioActual()?.puesto ?? 0))

    useEffect(() => {
        let mounted = true
        authService.ObtenerOpcionesRegistro()
            .then((result) => {
                if (mounted) setOpciones(result)
            })
            .catch((error: unknown) => {
                if (mounted) {
                    setNotice({
                        kind: 'error',
                        text: error instanceof Error ? error.message : 'No fue posible cargar las opciones de registro.',
                    })
                }
            })
            .finally(() => {
                if (mounted) setLoadingOptions(false)
            })

        return () => {
            mounted = false
        }
    }, [])

    const puestoSeleccionado = Number(form.puesto)
    const esSubdireccion = (area: { nombre: string, id_subdireccion: number | null }) => (
        area.id_subdireccion == null && area.nombre.toUpperCase().startsWith('SUBDIRECCION')
    )
    const subdirecciones = opciones?.areas.filter(esSubdireccion) ?? []
    const departamentos = opciones?.areas.filter((area) => !esSubdireccion(area)) ?? []
    const personalActivo = opciones?.personal ?? []

    const areaTieneTitular = (id_area: number | string, puesto: number) => personalActivo.some((personal) => (
        Number(personal.puesto) === puesto && Number(personal.area) === Number(id_area)
    ))
    const departamentoTieneJefe = (id_area: number | string) => areaTieneTitular(id_area, 3)
    const subdireccionOcupada = (id_area: number | string) => areaTieneTitular(id_area, 2)

    const hayDirectorActivo = personalActivo.some((personal) => Number(personal.puesto) === 1)
    const subdirectoresActivos = personalActivo.filter((personal) => Number(personal.puesto) === 2).length
    const subdirectorBloqueado = subdirectoresActivos >= 2
        || subdirecciones.every((area) => subdireccionOcupada(area.id_area))
    const jefeBloqueado = departamentos.every((area) => departamentoTieneJefe(area.id_area))

    // El select de área cambia según el puesto: subdirecciones libres para subdirector, departamentos para el resto.
    const areasDisponibles = puestoSeleccionado === 2
        ? subdirecciones.filter((area) => !subdireccionOcupada(area.id_area))
        : puestoSeleccionado === 1 ? [] : departamentos

    const jefesDisponibles = personalActivo.filter((personal) => {
        if (puestoSeleccionado === 2) return Number(personal.puesto) === 1
        if (puestoSeleccionado === 3) {
            const areaSeleccionada = departamentos.find((area) => Number(area.id_area) === Number(form.area))
            if (!areaSeleccionada) return false
            // Departamento sin subdirección: depende directamente del director.
            if (areaSeleccionada.id_subdireccion == null) return Number(personal.puesto) === 1
            return Number(personal.puesto) === 2 && Number(personal.area) === Number(areaSeleccionada.id_subdireccion)
        }
        if (puestoSeleccionado === 4) {
            return Number(personal.puesto) === 3 && Number(personal.area) === Number(form.area)
        }
        return false
    })

    const hayCupoDisponible = puestoSeleccionado === 1
        ? !hayDirectorActivo
        : puestoSeleccionado === 2
            ? !subdirectorBloqueado && (!form.area || !subdireccionOcupada(form.area))
            : puestoSeleccionado === 3
                ? !form.area || !departamentoTieneJefe(form.area)
                : true

    function nombreArea(id_area: string) {
        return opciones?.areas.find((area) => Number(area.id_area) === Number(id_area))?.nombre ?? 'El departamento'
    }

    function updateField(field: keyof RegisterForm, value: string) {
        if (field === 'puesto') {
            const nuevoPuesto = Number(value)
            let area = form.area
            if (nuevoPuesto === 1) {
                area = ''
            } else if (area) {
                const areaActual = opciones?.areas.find((item) => Number(item.id_area) === Number(area))
                const areaEsSubdireccion = areaActual ? esSubdireccion(areaActual) : false
                if ((nuevoPuesto === 2) !== areaEsSubdireccion) area = ''
                else if (nuevoPuesto === 2 && subdireccionOcupada(area)) area = ''
            }

            if (nuevoPuesto === 3 && area && departamentoTieneJefe(area)) {
                setPuestoError(`${nombreArea(area)} ya cuenta con un jefe de departamento.`)
                setForm((current) => ({ ...current, puesto: '', area, id_jefe: '' }))
                return
            }

            setPuestoError(null)
            setForm((current) => ({ ...current, puesto: value, area, id_jefe: '' }))
            return
        }

        if (field === 'area') {
            if (puestoSeleccionado === 3 && departamentoTieneJefe(value)) {
                setPuestoError(`${nombreArea(value)} ya cuenta con un jefe de departamento. Selecciona otro puesto o departamento.`)
                setForm((current) => ({ ...current, puesto: '', area: value, id_jefe: '' }))
                return
            }
            setPuestoError(null)
            setForm((current) => ({ ...current, area: value, id_jefe: '' }))
            return
        }

        setForm((current) => ({ ...current, [field]: value }))
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setNotice(null)

        if (form.contrasena !== form.confirmarContrasena) {
            setNotice({ kind: 'error', text: 'Las contraseñas no coinciden.' })
            return
        }

        if (!opciones) {
            setNotice({ kind: 'error', text: 'No se pudieron cargar las opciones de registro.' })
            return
        }

        if (!hayCupoDisponible) {
            setNotice({
                kind: 'error',
                text: puestoSeleccionado === 1
                    ? 'Ya existe un director activo.'
                    : puestoSeleccionado === 3
                        ? 'El departamento seleccionado ya cuenta con un jefe.'
                    : subdirectoresActivos >= 2
                        ? 'Ya están ocupadas las dos plazas de subdirector.'
                        : 'Ya existe un subdirector activo en esta subdirección.',
            })
            return
        }

        if (puestoSeleccionado !== 1 && !jefesDisponibles.some((jefe) => Number(jefe.id_personal) === Number(form.id_jefe))) {
            setNotice({ kind: 'error', text: 'Selecciona un jefe activo que corresponda al puesto y al área.' })
            return
        }

        setIsSubmitting(true)
        try {
            const result = await authService.register({
                nombre: form.nombre.trim(),
                apellido_p: form.apellido_p.trim(),
                apellido_m: form.apellido_m.trim(),
                telefono: form.telefono.trim(),
                cisco: form.cisco.trim() || null,
                rfc: form.rfc.trim(),
                curp: form.curp.trim(),
                correo: form.correo.trim(),
                puesto: puestoSeleccionado,
                area: puestoSeleccionado === 1 ? null : Number(form.area),
                id_jefe: puestoSeleccionado === 1 ? null : Number(form.id_jefe),
                contrasena: form.contrasena,
                permiso_recepcion: puedeOtorgarRecepcion && permisoRecepcion,
            })

            setNotice({ kind: 'success', text: result.message ?? 'Usuario registrado con éxito.' })
            setForm({ ...initialForm })
            setPuestoError(null)
            setPermisoRecepcion(false)
            try {
                setOpciones(await authService.ObtenerOpcionesRegistro())
            } catch (error) {
                setNotice({
                    kind: 'error',
                    text: `El usuario se registró, pero no se actualizaron las opciones: ${
                        error instanceof Error ? error.message : 'recarga la pantalla para ver los cambios.'
                    }`,
                })
            }
        } catch (error) {
            setNotice({
                kind: 'error',
                text: error instanceof Error ? error.message : 'Ocurrió un error al registrar el usuario.',
            })
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <main className="registro-page">
            <header className="registro-topbar">
                <a className="registro-brand" href="#inicio" onClick={(event) => event.preventDefault()}>
                    <span className="registro-brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
                    <span>SIGSA</span>
                </a>
                <div className="registro-topbar-meta">
                    <span className="registro-topbar-dot" aria-hidden="true" />
                    <span>Gestión de personal</span>
                </div>
            </header>

            <section className="registro-content" id="inicio">
                <div className="registro-heading">
                    <span className="registro-eyebrow">ACCESO A SIGSA</span>
                    <h1>Registrar usuario</h1>
                    <p>Completa tus datos para crear una cuenta en el sistema.</p>
                </div>

                <div className="registro-layout">
                    <form className="registro-form" onSubmit={handleSubmit}>
                        <div className="registro-form-heading">
                            <div>
                                <span className="registro-step">01</span>
                                <h2>Datos del usuario</h2>
                            </div>
                            <span className="registro-required-note"><span aria-hidden="true">*</span> Obligatorio</span>
                        </div>

                        <div className="registro-fields">
                            <div className="registro-field">
                                <label htmlFor="registro-nombre">Nombre(s) <span aria-hidden="true">*</span></label>
                                <input
                                    id="registro-nombre"
                                    name="nombre"
                                    value={form.nombre}
                                    onChange={(event) => updateField('nombre', event.target.value)}
                                    autoComplete="given-name"
                                    maxLength={20}
                                    required
                                />
                            </div>

                            <div className="registro-field">
                                <label htmlFor="registro-apellido-p">Apellido paterno <span aria-hidden="true">*</span></label>
                                <input
                                    id="registro-apellido-p"
                                    name="apellido_p"
                                    value={form.apellido_p}
                                    onChange={(event) => updateField('apellido_p', event.target.value)}
                                    autoComplete="family-name"
                                    maxLength={25}
                                    required
                                />
                            </div>

                            <div className="registro-field">
                                <label htmlFor="registro-apellido-m">Apellido materno <span aria-hidden="true">*</span></label>
                                <input
                                    id="registro-apellido-m"
                                    name="apellido_m"
                                    value={form.apellido_m}
                                    onChange={(event) => updateField('apellido_m', event.target.value)}
                                    maxLength={25}
                                    required
                                />
                            </div>

                            <div className="registro-field">
                                <label htmlFor="registro-telefono">Teléfono <span aria-hidden="true">*</span></label>
                                <input
                                    id="registro-telefono"
                                    name="telefono"
                                    type="tel"
                                    value={form.telefono}
                                    onChange={(event) => updateField('telefono', event.target.value)}
                                    autoComplete="tel"
                                    maxLength={12}
                                    required
                                />
                            </div>

                            <div className="registro-field">
                                <label htmlFor="registro-cisco">Cisco (extensión)</label>
                                <input
                                    id="registro-cisco"
                                    name="cisco"
                                    inputMode="numeric"
                                    value={form.cisco}
                                    onChange={(event) => updateField('cisco', event.target.value.replace(/\D/g, ''))}
                                    autoComplete="off"
                                    maxLength={5}
                                    placeholder="Opcional"
                                />
                            </div>

                            <div className="registro-field">
                                <label htmlFor="registro-rfc">RFC <span aria-hidden="true">*</span></label>
                                <input
                                    id="registro-rfc"
                                    name="rfc"
                                    value={form.rfc}
                                    onChange={(event) => updateField('rfc', event.target.value)}
                                    autoComplete="off"
                                    maxLength={13}
                                    required
                                />
                            </div>

                            <div className="registro-field">
                                <label htmlFor="registro-curp">CURP <span aria-hidden="true">*</span></label>
                                <input
                                    id="registro-curp"
                                    name="curp"
                                    value={form.curp}
                                    onChange={(event) => updateField('curp', event.target.value)}
                                    autoComplete="off"
                                    maxLength={18}
                                    required
                                />
                            </div>

                            <div className="registro-field registro-field-wide">
                                <label htmlFor="registro-correo">Correo electrónico <span aria-hidden="true">*</span></label>
                                <input
                                    id="registro-correo"
                                    name="correo"
                                    type="email"
                                    value={form.correo}
                                    onChange={(event) => updateField('correo', event.target.value)}
                                    autoComplete="email"
                                    maxLength={150}
                                    placeholder="nombre@institucion.gob.mx"
                                    required
                                />
                            </div>

                            <div className="registro-field">
                                <label htmlFor="registro-puesto">Puesto <span aria-hidden="true">*</span></label>
                                <select
                                    id="registro-puesto"
                                    name="puesto"
                                    value={form.puesto}
                                    onChange={(event) => updateField('puesto', event.target.value)}
                                    aria-invalid={puestoError ? true : undefined}
                                    aria-describedby={puestoError ? 'registro-puesto-error' : undefined}
                                    disabled={loadingOptions}
                                    required
                                >
                                    <option value="" disabled>Selecciona un puesto</option>
                                    <option value="1" disabled={hayDirectorActivo}>
                                        Director{hayDirectorActivo ? ' (ocupado)' : ''}
                                    </option>
                                    <option value="2" disabled={subdirectorBloqueado}>
                                        Subdirector{subdirectorBloqueado ? ' (ocupado)' : ''}
                                    </option>
                                    <option value="3" disabled={jefeBloqueado}>
                                        Jefe de departamento{jefeBloqueado ? ' (todos ocupados)' : ''}
                                    </option>
                                    <option value="4">Trabajador de departamento</option>
                                </select>
                                {puestoError && (
                                    <span id="registro-puesto-error" className="registro-field-error" role="alert">
                                        {puestoError}
                                    </span>
                                )}
                            </div>

                            <div className="registro-field">
                                <label htmlFor="registro-area">
                                    {puestoSeleccionado === 2 ? 'Subdirección' : 'Departamento'}
                                    {puestoSeleccionado !== 1 && <span aria-hidden="true"> *</span>}
                                </label>
                                <select
                                    id="registro-area"
                                    name="area"
                                    value={form.area}
                                    onChange={(event) => updateField('area', event.target.value)}
                                    required={puestoSeleccionado !== 1}
                                    disabled={loadingOptions || puestoSeleccionado === 1}
                                >
                                    <option value="" disabled>
                                        {puestoSeleccionado === 1
                                            ? 'El director no tiene área asignada'
                                            : puestoSeleccionado === 2 ? 'Selecciona una subdirección' : 'Selecciona un departamento'}
                                    </option>
                                    {areasDisponibles.map((area) => (
                                        <option key={area.id_area} value={area.id_area}>{area.nombre}</option>
                                    ))}
                                </select>
                                {!loadingOptions && puestoSeleccionado !== 1 && areasDisponibles.length === 0 && (
                                    <span className="registro-field-help">
                                        No hay áreas disponibles para este puesto. Verifica la jerarquía de áreas.
                                    </span>
                                )}
                            </div>

                            {form.puesto && puestoSeleccionado !== 1 && (
                                <div className="registro-field">
                                    <label htmlFor="registro-jefe">Jefe directo <span aria-hidden="true">*</span></label>
                                    <select
                                        id="registro-jefe"
                                        name="id_jefe"
                                        value={form.id_jefe}
                                        onChange={(event) => updateField('id_jefe', event.target.value)}
                                        required
                                        disabled={!form.area || loadingOptions || jefesDisponibles.length === 0}
                                    >
                                        <option value="" disabled>Selecciona un jefe</option>
                                        {jefesDisponibles.map((jefe) => (
                                            <option key={jefe.id_personal} value={jefe.id_personal}>
                                                {jefe.nombre} {jefe.apellido_p} {jefe.apellido_m}
                                            </option>
                                        ))}
                                    </select>
                                    {form.area && jefesDisponibles.length === 0 && (
                                        <span className="registro-field-help">
                                            No hay un jefe activo disponible para el área seleccionada.
                                        </span>
                                    )}
                                </div>
                            )}

                            {!hayCupoDisponible && (
                                <p className="registro-field-help registro-field-wide">
                                    {puestoSeleccionado === 1
                                        ? 'El puesto de director ya está ocupado por un usuario activo.'
                                        : puestoSeleccionado === 3
                                            ? 'El departamento seleccionado ya cuenta con un jefe.'
                                        : subdirectoresActivos >= 2
                                            ? 'Las dos plazas de subdirector ya están ocupadas.'
                                            : 'El puesto de subdirector ya está ocupado en esta subdirección.'}
                                </p>
                            )}

                            <div className="registro-field">
                                <label htmlFor="registro-contrasena">Contraseña <span aria-hidden="true">*</span></label>
                                <div className="registro-password">
                                    <input
                                        id="registro-contrasena"
                                        name="contrasena"
                                        type={passwordVisible ? 'text' : 'password'}
                                        value={form.contrasena}
                                        onChange={(event) => updateField('contrasena', event.target.value)}
                                        autoComplete="new-password"
                                        required
                                    />
                                    <button
                                        type="button"
                                        aria-label={passwordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                        onClick={() => setPasswordVisible((visible) => !visible)}
                                    >
                                        {passwordVisible ? 'Ocultar' : 'Mostrar'}
                                    </button>
                                </div>
                            </div>

                            <div className="registro-field">
                                <label htmlFor="registro-confirmar-contrasena">Confirmar contraseña <span aria-hidden="true">*</span></label>
                                <input
                                    id="registro-confirmar-contrasena"
                                    name="confirmar_contrasena"
                                    type={passwordVisible ? 'text' : 'password'}
                                    value={form.confirmarContrasena}
                                    onChange={(event) => updateField('confirmarContrasena', event.target.value)}
                                    autoComplete="new-password"
                                    required
                                />
                            </div>

                            {puedeOtorgarRecepcion && (
                                <label className="registro-permiso registro-field-wide" htmlFor="registro-permiso-recepcion">
                                    <input
                                        id="registro-permiso-recepcion"
                                        name="permiso_recepcion"
                                        type="checkbox"
                                        checked={permisoRecepcion}
                                        onChange={(event) => setPermisoRecepcion(event.target.checked)}
                                    />
                                    <span>
                                        <strong>Permiso de recepción</strong>
                                        <small>
                                            Podrá ver las salidas en curso de toda la dirección y cerrarlas,
                                            excepto las propias. No podrá aceptar ni rechazar solicitudes.
                                        </small>
                                    </span>
                                </label>
                            )}
                        </div>

                        {notice && (
                            <p className={`registro-notice registro-notice-${notice.kind}`} role={notice.kind === 'error' ? 'alert' : 'status'}>
                                <span aria-hidden="true">{notice.kind === 'success' ? '✓' : '!'}</span>
                                {notice.text}
                            </p>
                        )}

                        <div className="registro-form-actions">
                            <span>Los campos marcados con * son obligatorios.</span>
                            <button type="submit" disabled={isSubmitting || loadingOptions || !opciones}>
                                {loadingOptions ? 'Cargando opciones…' : isSubmitting ? 'Registrando…' : 'Crear cuenta'}
                                <span aria-hidden="true">→</span>
                            </button>
                        </div>
                    </form>

                    <aside className="registro-aside" aria-label="Información del registro">
                        <span className="registro-aside-index">SIGSA / USUARIOS</span>
                        <div className="registro-aside-rule" />
                        <h2>Un buen comienzo para trabajar en equipo.</h2>
                        <p>Registra tu información para contar con acceso a las herramientas de gestión de SIGSA.</p>
                        <div className="registro-aside-status">
                            <span aria-hidden="true">i</span>
                            <span>El correo, RFC, CURP y teléfono deben ser únicos.</span>
                        </div>
                        <span className="registro-aside-footer">GESTIÓN · EQUIPO · SERVICIO</span>
                    </aside>
                </div>
            </section>

            <footer className="registro-footer">
                <span>© SIGSA</span>
                <a href="/">Volver al inicio de sesión</a>
            </footer>
        </main>
    )
}

export default RegistrarScreen
