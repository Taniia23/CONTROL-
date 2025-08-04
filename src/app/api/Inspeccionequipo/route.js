// file: app/api/checklist/route.js  (o pages/api/checklist.js si usas Pages Router)
import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth' // ajusta la ruta si tu authOptions está en otro lado

export async function POST(request) {
  try {
    // Validar sesión (evita que el middleware redirija en HTML)
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'No autenticado' },
        { status: 401 }
      )
    }

    const body = await request.json()
    let {
      equipoId,
      codigoEquipo,
      checklist,
      fechaExtintor,
      puntuacion,
      requiereAccion,
    } = body

    // Validación básica
    if (
      (equipoId === undefined && !codigoEquipo) ||
      typeof checklist !== 'object' ||
      !fechaExtintor ||
      typeof puntuacion !== 'number' ||
      typeof requiereAccion !== 'boolean'
    ) {
      return NextResponse.json(
        {
          success: false,
          message: 'Faltan campos obligatorios o tienen tipo incorrecto',
        },
        { status: 400 }
      )
    }

    // Resolver equipoId desde codigoEquipo si no viene
    if ((equipoId === undefined || equipoId === null) && codigoEquipo) {
      const equipoPrevio = await prisma.equipo.findFirst({
        where: {
          codigo: codigoEquipo.toString().toUpperCase(),
        },
        orderBy: {
          fechaCreacion: 'desc',
        },
      })

      if (!equipoPrevio) {
        return NextResponse.json(
          {
            success: false,
            message: `No se encontró un registro previo para el código ${codigoEquipo}`,
          },
          { status: 404 }
        )
      }
      equipoId = equipoPrevio.id
    }

    if (equipoId === undefined || equipoId === null) {
      return NextResponse.json(
        {
          success: false,
          message: 'No se pudo determinar el ID del equipo',
        },
        { status: 400 }
      )
    }

    // Crear checklist
    const nuevoChecklist = await prisma.checklistEquipo.create({
      data: {
        equipoId: Number(equipoId),
        checklist,
        fechaExtintor: new Date(fechaExtintor),
        puntuacion,
        requiereAccion,
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Checklist guardado exitosamente',
      data: nuevoChecklist,
    })
  } catch (error) {
    console.error('Error al guardar checklist:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Error interno del servidor',
        error: error?.message || String(error),
      },
      { status: 500 }
    )
  }
}
