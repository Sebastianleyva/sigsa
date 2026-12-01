<?php
header('Content-Type: application/json');

require_once '../../../includes/auth.php';
require_once '../../../includes/conexion.php';

switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        $usuario = validar_jwt_requerido();
        validar_csrf_requerido();
        requerir_rol([1, 2, 3]);
        listar_personal_baja($pdo, obtener_usuario_baja($pdo, $usuario));
        break;
    case 'PATCH':
        $usuario = validar_jwt_requerido();
        validar_csrf_requerido();
        requerir_rol([1, 2, 3]);
        $input = json_decode(file_get_contents('php://input'), true);
        dar_de_baja_personal($pdo, obtener_usuario_baja($pdo, $usuario), is_array($input) ? $input : []);
        break;
    default:
        http_response_code(405);
        echo json_encode(['ERROR' => 'Método no permitido']);
        break;
}

function responder_baja(PDO $pdo, int $status, array $body): void
{
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code($status);
    echo json_encode($body);
    exit;
}

/**
 * Obtiene puesto y área actuales desde la base de datos para no confiar en datos viejos del token.
 */
function obtener_usuario_baja(PDO $pdo, array $usuario): array
{
    $id_personal = filter_var($usuario['sub'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($id_personal === false) {
        responder_baja($pdo, 401, ['ERROR' => 'Sesión inválida']);
    }

    $consulta = $pdo->prepare(
        "SELECT id_personal, puesto, area FROM personal
         WHERE id_personal = :id_personal AND activo = '1'"
    );
    $consulta->execute(['id_personal' => $id_personal]);
    $actual = $consulta->fetch();

    if (!$actual || !in_array((int) $actual['puesto'], [1, 2, 3], true)) {
        responder_baja($pdo, 403, ['ERROR' => 'No tienes permisos para dar de baja personal']);
    }

    return [
        'id_personal' => (int) $actual['id_personal'],
        'puesto' => (int) $actual['puesto'],
        'area' => $actual['area'] === null ? null : (int) $actual['area'],
    ];
}

/**
 * Condición SQL (sobre el alias p) que limita el personal que el usuario puede dar de baja:
 * director → todos; subdirector → su subdirección; jefe → trabajadores de su departamento.
 */
function condicion_alcance_baja(array $actual): array
{
    $condicion = "p.activo = '1' AND p.id_personal <> :id_actual";
    $parametros = ['id_actual' => $actual['id_personal']];

    if ($actual['puesto'] === 2) {
        $condicion .= ' AND p.area IN (SELECT id_area FROM areas WHERE id_subdireccion = :area_actual)';
        $parametros['area_actual'] = $actual['area'] ?? 0;
    } elseif ($actual['puesto'] === 3) {
        $condicion .= ' AND p.puesto = 4 AND p.area = :area_actual';
        $parametros['area_actual'] = $actual['area'] ?? 0;
    }

    return [$condicion, $parametros];
}

/**
 * Devuelve, por id_personal, la lista de motivos que impiden darlo de baja.
 */
function obtener_pendientes_baja(PDO $pdo, array $ids): array
{
    $ids = array_values(array_unique(array_map('intval', $ids)));
    $pendientes = [];
    foreach ($ids as $id) {
        $pendientes[$id] = [];
    }
    if (count($ids) === 0) {
        return $pendientes;
    }

    $marcadores = implode(',', array_fill(0, count($ids), '?'));
    $verificaciones = [
        [
            "SELECT id_personal, COUNT(*) AS total FROM salidas
             WHERE id_personal IN ($marcadores) AND estado IN ('PENDIENTE', 'EN CURSO')
             GROUP BY id_personal",
            'salida(s) pendiente(s) o en curso',
        ],
        [
            "SELECT pc.id_personal, COUNT(DISTINCT c.id_comision) AS total
             FROM personal_comisionado pc
             JOIN comisiones c ON c.id_comision = pc.id_comision
             WHERE pc.id_personal IN ($marcadores)
               AND UPPER(TRIM(c.estado)) NOT IN ('FINALIZADA', 'RECHAZADA', 'CANCELADA')
             GROUP BY pc.id_personal",
            'comisión(es) sin finalizar',
        ],
        [
            "SELECT id_personal, COUNT(*) AS total FROM reportes
             WHERE id_personal IN ($marcadores) AND UPPER(TRIM(estado)) <> 'FINALIZADO'
             GROUP BY id_personal",
            'reporte(s) de mantenimiento sin finalizar',
        ],
        [
            "SELECT id_personal, COUNT(*) AS total FROM (
                 SELECT id_requisicion, id_solicita AS id_personal FROM requisiciones
                 WHERE UPPER(TRIM(estado)) IN ('EN ESPERA', 'PENDIENTE')
                 UNION
                 SELECT id_requisicion, id_elabora AS id_personal FROM requisiciones
                 WHERE UPPER(TRIM(estado)) IN ('EN ESPERA', 'PENDIENTE')
             ) r
             WHERE id_personal IN ($marcadores)
             GROUP BY id_personal",
            'requisición(es) en espera de aprobación',
        ],
        [
            "SELECT id_personal, COUNT(*) AS total FROM incidencias
             WHERE id_personal IN ($marcadores) AND UPPER(TRIM(estado)) = 'PENDIENTE'
             GROUP BY id_personal",
            'incidencia(s) pendiente(s) de revisión',
        ],
        [
            "SELECT id_personal, COUNT(*) AS total FROM solicitudes
             WHERE id_personal IN ($marcadores) AND comisionada = 0
             GROUP BY id_personal",
            'solicitud(es) de comisión sin atender',
        ],
    ];

    foreach ($verificaciones as [$sql, $descripcion]) {
        $consulta = $pdo->prepare($sql);
        $consulta->execute($ids);
        foreach ($consulta->fetchAll() as $fila) {
            $id = (int) $fila['id_personal'];
            if (isset($pendientes[$id]) && (int) $fila['total'] > 0) {
                $pendientes[$id][] = ((int) $fila['total']) . ' ' . $descripcion;
            }
        }
    }

    return $pendientes;
}

function listar_personal_baja(PDO $pdo, array $actual): void
{
    [$condicion, $parametros] = condicion_alcance_baja($actual);

    $consulta = $pdo->prepare(
        "SELECT p.id_personal, p.nombre, p.apellido_p, p.apellido_m, p.correo, p.cisco,
                p.puesto, pu.nombre AS puesto_nombre, a.nombre AS area_nombre
         FROM personal p
         LEFT JOIN puestos pu ON pu.id_puesto = p.puesto
         LEFT JOIN areas a ON a.id_area = p.area
         WHERE $condicion
         ORDER BY p.puesto, a.nombre, p.nombre, p.apellido_p"
    );
    $consulta->execute($parametros);
    $personal = $consulta->fetchAll();

    $pendientes = obtener_pendientes_baja($pdo, array_column($personal, 'id_personal'));

    $resultado = array_map(static function (array $fila) use ($pendientes): array {
        $id = (int) $fila['id_personal'];
        return [
            'id_personal' => $id,
            'nombre' => $fila['nombre'],
            'apellido_p' => $fila['apellido_p'],
            'apellido_m' => $fila['apellido_m'],
            'correo' => $fila['correo'],
            'cisco' => $fila['cisco'],
            'puesto' => (int) $fila['puesto'],
            'puesto_nombre' => $fila['puesto_nombre'],
            'area_nombre' => $fila['area_nombre'],
            'pendientes' => $pendientes[$id] ?? [],
        ];
    }, $personal);

    http_response_code(200);
    echo json_encode($resultado);
}

function dar_de_baja_personal(PDO $pdo, array $actual, array $input): void
{
    $id_personal = filter_var($input['id_personal'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($id_personal === false) {
        responder_baja($pdo, 400, ['ERROR' => 'El personal seleccionado no es válido']);
    }

    [$condicion, $parametros] = condicion_alcance_baja($actual);
    $parametros['id_objetivo'] = $id_personal;

    try {
        $pdo->beginTransaction();

        $consulta = $pdo->prepare(
            "SELECT p.id_personal FROM personal p
             WHERE p.id_personal = :id_objetivo AND $condicion
             FOR UPDATE"
        );
        $consulta->execute($parametros);
        if (!$consulta->fetch()) {
            responder_baja($pdo, 403, ['ERROR' => 'No tienes permiso para dar de baja a este personal o ya no está activo']);
        }

        $pendientes = obtener_pendientes_baja($pdo, [$id_personal])[$id_personal];
        if (count($pendientes) > 0) {
            responder_baja($pdo, 409, [
                'ERROR' => 'El personal tiene trámites pendientes y no puede darse de baja',
                'pendientes' => $pendientes,
            ]);
        }

        $baja = $pdo->prepare(
            "UPDATE personal SET activo = '0' WHERE id_personal = :id_personal AND activo = '1'"
        );
        $baja->execute(['id_personal' => $id_personal]);
        $pdo->commit();

        http_response_code(200);
        echo json_encode(['message' => 'El personal fue dado de baja del sistema']);
    } catch (PDOException $error) {
        error_log('Error al dar de baja personal: ' . $error->getMessage());
        responder_baja($pdo, 500, ['ERROR' => 'No fue posible dar de baja al personal']);
    }
}
