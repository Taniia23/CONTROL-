<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
// src/app/api/equipos/route.js
import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

// ✅ Crear equipo
export async function POST(request) {
  try {
    const body = await request.json();
    const esFinalizado = body.estatus === 'FINALIZADO';

    // 🔍 Validar campos solo si se finaliza
    if (esFinalizado) {
      const camposObligatorios = [
        'fecha',
        'cliente',
        'movimiento',
        'codigo',
        'horometroInicio',
        'horometroFin',
        'totalHorometro',
        'ubicacion',
        'operador'
      ];

      for (const campo of camposObligatorios) {
        if (!body[campo] && body[campo] !== 0) {
          return NextResponse.json(
            { success: false, message: `Campo requerido: ${campo}` },
            { status: 400 }
          );
        }
=======
=======
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    const body = await request.json();

    const camposObligatorios = [
      'fecha', 'cliente', 'movimiento', 'codigo',
      'horometroInicio', 'horometroFin', 'totalHorometro',
      'ubicacion', 'operador'
    ];
    for (const campo of camposObligatorios) {
      if (!body[campo]) {
        return NextResponse.json(
          { success: false, message: `Campo requerido: ${campo}` },
          { status: 400 }
        );
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
      }
    }

    const equipo = await prisma.equipos.create({
      data: {
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
        fecha: body.fecha || '',
        cliente: body.cliente || '',
        movimiento: body.movimiento || '',
        codigo: body.codigo || '',
        horometroInicio: body.horometroInicio || '',
        horometroFin: body.horometroFin ?? null,
        totalHorometro: body.totalHorometro || '',
        ubicacion: body.ubicacion || '',
        operador: body.operador || '',
        observacion: body.observacion || '',
        completo: esFinalizado,
        estatus: body.estatus || 'BORRADOR',
=======
=======
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
        fecha: body.fecha,
        cliente: body.cliente,
        movimiento: body.movimiento,
        codigo: body.codigo,
        horometroInicio: body.horometroInicio,
        horometroFin: body.horometroFin,
        totalHorometro: body.totalHorometro,
        ubicacion: body.ubicacion,
        operador: body.operador,
        observacion: body.observacion || '',
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
        userId: body.userId || null
      }
    });

    return NextResponse.json({
      success: true,
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
      message: 'Equipo creado exitosamente',
=======
      message: 'Equipo guardado exitosamente',
>>>>>>> Stashed changes
=======
      message: 'Equipo guardado exitosamente',
>>>>>>> Stashed changes
=======
      message: 'Equipo guardado exitosamente',
>>>>>>> Stashed changes
=======
      message: 'Equipo guardado exitosamente',
>>>>>>> Stashed changes
      data: equipo
    });

  } catch (error) {
    console.error('Error en POST /api/equipos:', error);
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor', error: error.message },
      { status: 500 }
    );
  }
}
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream

// ✅ Actualizar equipo
export async function PUT(request) {
  try {
    const body = await request.json();
    const id = parseInt(body.id, 10);
    if (isNaN(id)) {
      return NextResponse.json({ success: false, message: 'ID inválido' }, { status: 400 });
    }

    // Buscar el equipo en BD
    const equipoExistente = await prisma.equipos.findUnique({ where: { id } });
    if (!equipoExistente) {
      return NextResponse.json({ success: false, message: 'Equipo no encontrado' }, { status: 404 });
    }

    // 🚫 Si ya está finalizado, no permitir edición
    if (equipoExistente.estatus === 'FINALIZADO') {
      return NextResponse.json(
        { success: false, message: 'Este registro ya está finalizado y no puede editarse' },
        { status: 403 }
      );
    }

    const esFinalizado = body.estatus === 'FINALIZADO';

    // 🔍 Validar campos solo si se finaliza
    if (esFinalizado) {
      const camposObligatorios = [
        'fecha',
        'cliente',
        'movimiento',
        'codigo',
        'horometroInicio',
        'horometroFin',
        'totalHorometro',
        'ubicacion',
        'operador'
      ];

      for (const campo of camposObligatorios) {
        if (!body[campo] && body[campo] !== 0) {
          return NextResponse.json(
            { success: false, message: `Campo requerido: ${campo}` },
            { status: 400 }
          );
        }
      }
    }

    const equipo = await prisma.equipos.update({
      where: { id },
      data: {
        fecha: body.fecha || '',
        cliente: body.cliente || '',
        movimiento: body.movimiento || '',
        codigo: body.codigo || '',
        horometroInicio: body.horometroInicio || '',
        horometroFin: body.horometroFin ?? null,
        totalHorometro: body.totalHorometro || '',
        ubicacion: body.ubicacion || '',
        operador: body.operador || '',
        observacion: body.observacion || '',
        completo: esFinalizado,
        estatus: body.estatus // 👈 Respetamos lo que mande el frontend
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Equipo actualizado exitosamente',
      data: equipo
    });

  } catch (error) {
    console.error('Error en PUT /api/equipos:', error);
    return NextResponse.json(
      { success: false, message: 'Error al actualizar equipo', error: error.message },
      { status: 500 }
    );
  }
}

// ✅ Eliminar equipo
export async function DELETE(request) {
  try {
    const body = await request.json();
    const id = parseInt(body.id, 10);
    if (isNaN(id)) {
      return NextResponse.json({ success: false, message: 'ID inválido' }, { status: 400 });
    }

    await prisma.equipos.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: 'Registro eliminado correctamente'
    });

  } catch (error) {
    console.error('Error al eliminar equipo:', error);
    return NextResponse.json(
      { success: false, message: 'Error al eliminar equipo', error: error.message },
      { status: 500 }
    );
  }
}
=======
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
