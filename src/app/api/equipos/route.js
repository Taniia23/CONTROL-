import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'

// GET - Obtener todos los equipos
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page')) || 1
    const limit = parseInt(searchParams.get('limit')) || 10
    const cliente = searchParams.get('cliente')
    const movimiento = searchParams.get('movimiento')
    const operador = searchParams.get('operador')

    // Construir filtros dinámicos
    const where = {}
    if (cliente) where.cliente = { contains: cliente }
    if (movimiento) where.movimiento = { contains: movimiento }
    if (operador) where.operador = { contains: operador }

    // Calcular offset para paginación
    const offset = (page - 1) * limit

    // Obtener equipos con filtros y paginación
    const equipos = await prisma.equipos.findMany({
      where,
      skip: offset,
      take: limit,
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Contar total de registros para paginación
    const total = await prisma.equipos.count({ where })

    return NextResponse.json({
      success: true,
      data: equipos,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error al obtener equipos:', error)
    return NextResponse.json(
      { 
        success: false, 
        message: 'Error interno del servidor',
        error: error.message 
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

// POST - Crear nuevo equipo
export async function POST(request) {
  try {
    const body = await request.json()
    
    // Validar campos requeridos
    const requiredFields = [
      'fecha', 'cliente', 'movimiento', 'codigo', 
      'horometroInicio', 'horometroFin', 'totalHorometro',
      'ubicacion', 'operador'
    ]
    
    const missingFields = requiredFields.filter(field => !body[field])
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Campos requeridos faltantes',
          missingFields 
        },
        { status: 400 }
      )
    }

    // Crear nuevo equipo
    const nuevoEquipo = await prisma.equipos.create({
      data: {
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
        updatedAt: new Date()
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Equipo creado exitosamente',
      data: nuevoEquipo
    }, { status: 201 })

  } catch (error) {
    console.error('Error al crear equipo:', error)
    
    // Manejar errores específicos de Prisma
    if (error.code === 'P2002') {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Ya existe un registro con estos datos únicos' 
        },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { 
        success: false, 
        message: 'Error interno del servidor',
        error: error.message 
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}