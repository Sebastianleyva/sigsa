export type RegisterUserData = {
  nombre: string
  apellido_p: string
  apellido_m: string
  telefono: string
  cisco: string | null
  rfc: string
  curp: string
  correo: string
  puesto: number
  area: number | null
  id_jefe: number | null
  contrasena: string
  permiso_recepcion: boolean
}

export type RegisterResponse = {
  message?: string
  usuario?: {
    id: string
    nombre: string
    curp: string
    correo: string
  }
}

export type OpcionesRegistroResponse = {
  areas: {
    id_area: number
    nombre: string
    id_subdireccion: number | null
  }[]
  personal: {
    id_personal: number
    nombre: string
    apellido_p: string
    apellido_m: string
    puesto: number
    area: number | null
  }[]
}

export type PersonalBaja = {
  id_personal: number
  nombre: string
  apellido_p: string
  apellido_m: string
  correo: string
  cisco: string | null
  puesto: number
  puesto_nombre: string | null
  area_nombre: string | null
  pendientes: string[]
}

export type BajaPersonalError = Error & { pendientes?: string[] }

export type LoginCredencials = {
  correo : string,
  contrasena : string
}
export type LoginResponse ={
  message?: string
}

export type CambiarContrasenaData = {
  contrasena: string
  nueva_contrasena: string
}

export type CambiarContrasenaResponse = {
  MESSAGE: string
}

export type CrearSalidaData = {
  tipo_salida: string
  motivo: string
  destino: string
  solicita_respaldo: boolean
}

export type CrearSalidaResponse = {
  message?: string
  salida?: {
    id_salida: string
    tipo_salida: string
    motivo: string
    destino: string
    estado: string
  }
}

export type VerSalida = {
  numero_salidas: number
  id_salida: number
  tipo_salida: string
  motivo: string
  destino: string
  horade_salida: string | null
  horade_regreso: string | null
  fecha_llegada: string | null
  estado: string
  adeudo_tiempo: string | null
  requiere_justificante: number | boolean
  justificante_entregado: number | null
  fecha_justificante_entregado: string | null
}

export type VerSalidasPendientesResponse = {
  id_salida: number,
  tipo_salida: string,
  motivo: string,
  destino: string,
  // horade_salida: string | null,
  // horade_regreso: string | null,
  // adeudo: string | null,
  nombre: string,
  apellido_p: string,
  apellido_m: string,
  id_personal: number,
  area: number | null,
  solicita_respaldo: number | boolean
}

export type Usuario = {
  id_personal: number
  nombre: string
  apellido_p: string
  apellido_m: string
  correo: string
  puesto: number
  area: number | null
  area_nombre?: string | null
  id_jefe: number | null
  permiso_recepcion?: boolean
}

export type VerSalidasEnCursoResponse = {
  id_salida: number,
  tipo_salida: string,
  motivo: string,
  destino: string,
  fecha: string,
  hora_salida: string | null,
  hora_estimada: string | null,
  hora_llegada: string | null,
  fecha_llegada: string | null,
  adeudo_tiempo: string | null,
  requiere_justificante: number | boolean,
  justificante_entregado: number | null,
  nombre: string,
  apellido_p: string,
  apellido_m: string,
  id_personal: number,
  puesto: number,
  autorizante_nombre: string | null,
  autorizante_apellido_p: string | null,
  autorizante_apellido_m: string | null
}

export type AceptarSalidaData = {
  id_salida: number
  requiere_justificante: boolean
}

export type AceptarSalidaResponse = {
  message: string
  salida: {
    id_salida: number
    estado: string
    hora_salida: string
    hora_estimada: string
    requiere_justificante: boolean
  }
}

export type RechazarSalidaData = {
  id_salida: number
}
export type RechazarSalidaResponse = {
  id_salida: number
}

export type FinalizarSalidaResponse = {
  message: string
  salida: {
    id_salida: number
    estado: string
    hora_llegada: string
    fecha_llegada: string
    adeudo_tiempo: string | null
    requiere_justificante: boolean
    justificante_entregado: number | null
    fecha_justificante_entregado: string | null
  }
}

export type FinalizarSalidaData = {
  id_salida: number
  justificante_entregado: boolean | null
}

export type VerHistorialSalida = {
  id_salida: number
  destino: string
  motivo: string
  hora_llegada: string | null
  fecha_llegada: string | null
  hora_salida: string | null
  id_personal: number
  id_autoriza: number | null
  fecha: string
  adeudo_tiempo: string | null
  nombre: string
  apellido_p: string
  apellido_m: string
  area_nombre: string | null
  requiere_justificante: number | boolean
  justificante_entregado: number | null
  fecha_justificante_entregado: string | null
  autorizante_nombre: string | null
  autorizante_apellido_p: string | null
  autorizante_apellido_m: string | null
  cierra_nombre: string | null
  cierra_apellido_p: string | null
  cierra_apellido_m: string | null
  cierra_recepcion: number | null
}

export type VerHistorialResponse = {
  message: string
  "Número de salidas": number
  Salidas: VerHistorialSalida[]
}

export const authService: {
  register(userData: RegisterUserData): Promise<RegisterResponse>
    ObtenerOpcionesRegistro(): Promise<OpcionesRegistroResponse>
    VerPersonalBaja(): Promise<PersonalBaja[]>
    DarDeBajaPersonal(id_personal: number): Promise<{ message: string }>
    login(userData: LoginCredencials): Promise<LoginResponse>
    CambiarContrasena(datos: CambiarContrasenaData): Promise<CambiarContrasenaResponse>
    CrearSalida(solicitud: CrearSalidaData): Promise<CrearSalidaResponse>
    VerHistorialPersonal(): Promise<VerSalida[]>
    VerSalidasPendientes(): Promise<VerSalidasPendientesResponse[]>
    VerSalidasEnCurso(): Promise<VerSalidasEnCursoResponse[]>
    AceptarSalida(id: AceptarSalidaData): Promise<AceptarSalidaResponse> 
    RechazarSalida(id: RechazarSalidaData): Promise<RechazarSalidaResponse>
    FinalizarSalida(id: FinalizarSalidaData): Promise<FinalizarSalidaResponse>
    getUsuarioActual(): Usuario | null
    VerHistorial(mes?: number, anio?: number): Promise<VerHistorialResponse>
}
