<div align="center">

# SIGSA

### Sistema de Gestión de Servicios Administrativos

Plataforma institucional para la administración de los servicios internos<br/>
de la Dirección de Tecnologías y Sistemas de la SEED.

<br/>

![React](https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![PHP](https://img.shields.io/badge/PHP-8-777BB4?style=flat-square&logo=php&logoColor=white)
![MariaDB](https://img.shields.io/badge/MariaDB%20%2F%20MySQL-InnoDB-003545?style=flat-square&logo=mariadb&logoColor=white)
![Licencia](https://img.shields.io/badge/uso-interno-176C58?style=flat-square)

<br/>

[Descripción](#descripción-general) ·
[Módulos](#módulos-funcionales) ·
[Arquitectura](#arquitectura) ·
[Seguridad](#seguridad) ·
[Instalación](#instalación) ·
[Estructura](#estructura-del-repositorio) ·
[Contribución](#lineamientos-de-contribución)

</div>

---

## Descripción general

**SIGSA** centraliza y digitaliza los procesos administrativos de la Dirección: el control de salidas del personal, la planeación y el seguimiento de comisiones, la gestión de viáticos y el mantenimiento preventivo y correctivo de la infraestructura tecnológica.

La plataforma reemplaza formatos en papel y hojas de cálculo dispersas con un flujo único, trazable y basado en la estructura jerárquica de la institución. Cada solicitud llega a quien corresponde autorizarla y cada trámite deja un registro consultable.

<table>
  <tr>
    <td width="33%" valign="top">
      <strong>Trazabilidad</strong><br/>
      <sub>Cada salida, comisión, requisición e incidencia conserva su historial, sus responsables y sus fechas.</sub>
    </td>
    <td width="33%" valign="top">
      <strong>Control jerárquico</strong><br/>
      <sub>Las autorizaciones siguen la cadena Dirección → Subdirección → Departamento → Personal.</sub>
    </td>
    <td width="33%" valign="top">
      <strong>Documentación oficial</strong><br/>
      <sub>Generación de formatos institucionales listos para imprimir y firmar.</sub>
    </td>
  </tr>
</table>

---

## Módulos funcionales

### Salidas del personal

| Funcionalidad | Descripción |
|---|---|
| Solicitud de salida | Registro de salidas médicas, personales o por cita, con motivo y destino. |
| Autorización jerárquica | El jefe inmediato acepta o rechaza; el subdirector actúa como respaldo cuando se solicita. |
| Seguimiento en curso | Control de hora de salida, hora estimada de regreso y cálculo automático del adeudo de tiempo. |
| Cierre por recepción | El personal con permiso de recepción da seguimiento y cierra las salidas en curso de toda la dirección. |
| Registro de cierre | Cada salida conserva quién la autorizó y quién la cerró, ya sea un mando o recepción. |
| Justificantes | Registro de entrega de justificantes y detección de entregas a destiempo. |
| Historiales | Historial personal del mes en curso e historial general por mes para los mandos, exportable a Excel. |

### Gestión de comisiones

| Funcionalidad | Descripción |
|---|---|
| Solicitudes de comisión | Captura de solicitudes de instituciones, incluidas la falla reportada y los datos de contacto. |
| Creación y asignación | Alta de comisiones por departamento y asignación de personal, con validación de traslape de fechas. |
| Ciclo de vida | Estados `PENDIENTE` → `PROGRAMADA` → `EN CURSO` → `FINALIZADA`. |
| Solicitud de viáticos | Cálculo con base en el tabulador por puesto, zona, pernocta y tipo de comprobación. |
| Informes de comisión | Un informe por comisionado; la comisión se cierra cuando todos los informes están completos. |
| Formatos de campo | Orden de servicio y reporte de soporte técnico generados desde la comisión. |

### Mantenimiento

| Funcionalidad | Descripción |
|---|---|
| Catálogo de servicios | Servicios preventivos con periodicidad configurable. |
| Calendario | Programación automática de servicios activos y reprogramación de fechas. |
| Incidencias | Reporte de fallas por parte del personal, con nivel de urgencia y flujo de aceptación. |
| Reportes | Seguimiento de mantenimientos en curso hasta su conclusión. |
| Requisiciones | Requisiciones de materiales y servicios con códigos contables, autorización e impresión. |

### Administración de cuentas

| Funcionalidad | Descripción |
|---|---|
| Registro de usuarios | Alta de personal por los mandos, con control de plazas: un director, dos subdirecciones y un jefe por departamento. |
| Permisos especiales | El director y los subdirectores pueden otorgar el permiso de recepción al registrar a un usuario. |
| Baja de personal | Baja lógica del personal subordinado, condicionada a que no tenga salidas, comisiones ni trámites pendientes. |
| Seguridad de la cuenta | Cambio de contraseña por parte del propio usuario. |

---

## Modelo de roles

El acceso y las autorizaciones se determinan por el **puesto** y el **área** de cada usuario.

| Puesto | Alcance |
|---|---|
| **Director** | Visión global de la Dirección. Autoriza a subdirectores y gestiona a todo el personal. |
| **Subdirector** | Gestiona los departamentos de su subdirección y respalda autorizaciones de salidas. |
| **Jefe de departamento** | Autoriza y gestiona al personal de su departamento. |
| **Personal de departamento** | Genera solicitudes, participa en comisiones y reporta incidencias. |

### Permisos complementarios

Además del puesto, algunas funciones se habilitan con permisos independientes de la jerarquía:

| Permiso | Alcance |
|---|---|
| **Recepción** | Ver las salidas en curso de toda la dirección y cerrarlas, excepto las propias. No autoriza ni rechaza solicitudes. Lo otorga el director o un subdirector, y la persona conserva su puesto y departamento. |

> Algunas funciones especializadas, como la operación de mantenimiento, también dependen del área de adscripción.

---

## Arquitectura

SIGSA tiene una arquitectura cliente–servidor desacoplada: una SPA en React consume una API REST en PHP sobre una base de datos relacional.

```mermaid
flowchart LR
    subgraph Cliente["Cliente · SPA"]
        UI["React 19 + TypeScript<br/>React Router"]
        SVC["Capa de servicios<br/>Axios"]
        UI --> SVC
    end

    subgraph Servidor["Servidor · Apache"]
        AUTH["Middleware de seguridad<br/>JWT · CSRF · Roles"]
        API["API REST por módulo<br/>auth · salidas · comisiones · mantenimiento"]
        PDF["Plantillas de documentos<br/>HTML + CSS"]
        AUTH --> API
        API --> PDF
    end

    DB[("MariaDB / MySQL<br/>InnoDB")]

    SVC -- "HTTP · JSON" --> AUTH
    API -- "PDO · consultas preparadas" --> DB
```

### Stack tecnológico

| Capa | Tecnologías |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, React Router, Axios, SheetJS (exportación a Excel) |
| **Backend** | PHP 8, PDO, API REST organizada por módulos (`routes` / `models`) |
| **Base de datos** | MariaDB / MySQL con motor InnoDB y transacciones |
| **Calidad** | ESLint con reglas de React Hooks, verificación estricta de tipos y pruebas unitarias en PHP |
| **Entorno local** | XAMPP (Apache + MariaDB) y el servidor de desarrollo de Vite |

---

## Seguridad

La protección de la información institucional es un requisito de diseño.

- **Autenticación con JWT**: cada petición a la API exige un token firmado y vigente.
- **Protección CSRF**: las operaciones exigen un token CSRF ligado a la sesión del servidor.
- **Autorización en el servidor**: los permisos por puesto, área y jerarquía se validan en el backend, sin depender de la interfaz.
- **Contraseñas cifradas**: las contraseñas se almacenan con `bcrypt`.
- **Consultas preparadas**: todo acceso a datos usa PDO con parámetros enlazados.
- **Integridad transaccional**: las operaciones críticas (altas, asignaciones, bajas) se ejecutan en transacciones con bloqueo de registros.
- **Baja lógica**: el personal dado de baja se desactiva y se conserva el historial de sus trámites.
- **Secretos fuera del repositorio**: las credenciales y claves viven en un archivo de configuración local excluido del control de versiones.

> [!IMPORTANT]
> Nunca versiones `backend/config/config.php` ni compartas credenciales, claves de firma o respaldos de la base de datos con información real.

---

## Instalación

### Requisitos previos

| Herramienta | Versión recomendada |
|---|---|
| XAMPP (Apache + MariaDB + PHP) | PHP 8.x |
| Node.js | 20 LTS o superior |
| npm | 10 o superior |

### 1. Obtener el código

Clona el repositorio dentro del directorio público de Apache:

```bash
cd <ruta-de-xampp>/htdocs
git clone <url-del-repositorio> sigsa
```

### 2. Preparar la base de datos

Crea una base de datos e importa el esquema incluido:

```bash
mysql -u <usuario> -p <nombre_base_de_datos> < backend/sql/sigsa.sql
```

### 3. Configurar el backend

Crea el archivo `backend/config/config.php` (está excluido del repositorio) con los parámetros de tu entorno:

```php
<?php
define('DB_HOST', 'localhost');
define('DB_PORT', '3306');
define('DB_NAME', '<nombre_base_de_datos>');
define('DB_USER', '<usuario>');
define('DB_PASS', '<contraseña>');

define('JWT_SECRET', '<cadena-aleatoria-larga-y-privada>');

define('BASE_PATH', '<ruta-absoluta-al-proyecto>');
define('BASE_URL', '<url-base-del-backend>');
define('RUTA_SUBIDAS', '<ruta-absoluta-a-backend/uploads>');
```

> [!TIP]
> Genera una `JWT_SECRET` robusta, por ejemplo con `php -r "echo bin2hex(random_bytes(32));"`, y usa un valor distinto en cada entorno.

### 4. Iniciar el frontend

```bash
cd frontend
npm install
npm run dev
```

Con Apache y MariaDB en ejecución, la aplicación queda disponible en `http://localhost:5173`.

### Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo con recarga en caliente. |
| `npm run build` | Verifica los tipos y genera la versión de producción en `frontend/dist`. |
| `npm run lint` | Ejecuta el análisis estático del código. |
| `npm run preview` | Sirve localmente la versión de producción. |

### Pruebas del backend

```bash
php backend/tests/crear_comision_test.php
php backend/tests/asignar_comision_test.php
php backend/tests/crear_solicitud_viaticos_test.php
```

---

## Estructura del repositorio

```text
sigsa/
├── backend/
│   ├── config/              # Configuración local (no versionada)
│   ├── includes/            # Autenticación, conexión y reglas jerárquicas compartidas
│   ├── modulos/
│   │   ├── auth/            # Inicio de sesión, registro, baja y cuentas
│   │   ├── salidas/         # Solicitudes, autorizaciones e historiales de salidas
│   │   ├── comisiones/      # Comisiones, viáticos, informes y formatos
│   │   │   ├── models/
│   │   │   ├── routes/
│   │   │   └── generador_pdf/
│   │   └── mantenimiento/   # Servicios, calendario, incidencias y requisiciones
│   ├── sql/                 # Esquema de la base de datos
│   ├── tests/               # Pruebas unitarias del backend
│   └── uploads/             # Archivos cargados por los usuarios (acceso restringido)
│
└── frontend/
    └── src/
        ├── api/             # Cliente HTTP e interceptores de seguridad
        ├── components/      # Componentes reutilizables
        ├── screens/         # Pantallas por módulo
        │   ├── auth/
        │   ├── salidas/
        │   ├── comisiones/
        │   └── mantenimiento/
        └── services/        # Capa de acceso a la API por módulo
```

---

## Lineamientos de contribución

### Flujo de trabajo

1. Crea una rama a partir de `main` con un nombre descriptivo (`feat/baja-personal`, `fix/historial-salidas`).
2. Antes de abrir una solicitud de integración, verifica que `npm run lint` y `npm run build` terminen sin errores.
3. Toda regla de negocio o permiso debe validarse en el **backend**; la interfaz solo refleja esas reglas.

### Convención de commits

El proyecto usa [Conventional Commits](https://www.conventionalcommits.org/es/) con mensajes en español:

| Prefijo | Uso |
|---|---|
| `feat:` | Nueva funcionalidad |
| `fix:` | Corrección de errores |
| `refactor:` | Cambio interno sin alterar el comportamiento |
| `docs:` | Cambios en la documentación |
| `test:` | Pruebas nuevas o actualizadas |

```text
feat: añado estado PROGRAMADA y validación de traslape de fechas al comisionar personal
```

---

<div align="center">

**SIGSA** · Sistema de Gestión de Servicios Administrativos<br/>
<sub>Dirección de Tecnologías y Sistemas · SEED</sub><br/>
<sub>Software de uso interno. Prohibida su distribución sin autorización.</sub>

</div>
