<?php

header('Content-Type: application/json');

require_once '../../../includes/auth.php';
require_once '../../../includes/conexion.php';
require_once '../../../includes/jerarquia_salidas.php';

switch($_SERVER['REQUEST_METHOD']){
    case 'GET':
        $usuario = validar_jwt_requerido();
        validar_csrf_requerido();
        requerir_acceso_salidas_en_curso($pdo, $usuario);
        ver_salidas_en_curso($pdo);
        break;
    default:
        http_response_code(405);
        echo json_encode(['ERROR' => 'Método no permitido']);
        break;
}

function ver_salidas_en_curso($pdo){

    $estado = "EN CURSO";

    $sql = $pdo -> prepare(
        'SELECT s.id_salida, s.tipo_salida, s.motivo, s.destino, s.fecha,
                s.hora_salida, s.hora_estimada, s.hora_llegada, s.fecha_llegada,
                s.adeudo_tiempo, s.requiere_justificante, s.justificante_entregado,
                s.id_personal,
                p.nombre, p.apellido_p, p.apellido_m, p.puesto,
                a.nombre AS autorizante_nombre,
                a.apellido_p AS autorizante_apellido_p,
                a.apellido_m AS autorizante_apellido_m
         FROM salidas s
         JOIN personal p ON p.id_personal = s.id_personal
         LEFT JOIN personal a ON a.id_personal = s.id_autoriza
         WHERE s.estado = :estado
         ORDER BY s.fecha DESC, s.hora_salida DESC, s.id_salida DESC'
    );
    
    $sql -> execute([
        'estado' => $estado
    ]);

    $salidas = $sql -> fetchAll();

    http_response_code(200);
    echo json_encode([
        "mensaje" => "Salidas activas obtenidas correctamente",
        "salidas" => $salidas
    ]);
}