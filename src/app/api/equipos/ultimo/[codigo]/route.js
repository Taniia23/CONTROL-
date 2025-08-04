import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET(request, { params }) {
  try {
    // Await params antes de desestructurar
    const { codigo } = await params
    
    if (!codigo) {
      return NextResponse.json(
        { success: false, message: 'Código de equipo requerido' },
        { status: 400 }
      )
    }

    const codigoDecodificado = decodeURIComponent(codigo).toUpperCase()
    
    console.log('Buscando último registro para equipo:', codigoDecodificado)

    // Buscar el último registro del equipo específico
    const ultimoRegistro = await prisma.equipos.findFirst({
      where: {
        codigo: {
          equals: codigoDecodificado
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    if (!ultimoRegistro) {
      console.log('No se encontró registro para:', codigoDecodificado)
      return NextResponse.json({
        success: false,
        message: `No se encontraron registros para el equipo ${codigoDecodificado}`
      }, { status: 404 })
    }

    console.log('Último registro encontrado:', ultimoRegistro.id)

    return NextResponse.json({
      success: true,
      data: ultimoRegistro
    })

  } catch (error) {
    console.error('Error al obtener último registro:', error)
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