import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import ExcelJS from 'exceljs'

const prisma = new PrismaClient()

export async function POST(request) {
  try {
    const { fechaInicio, fechaFin } = await request.json()

    if (!fechaInicio || !fechaFin) {
      return NextResponse.json(
        { success: false, message: 'Fechas de inicio y fin son requeridas' },
        { status: 400 }
      )
    }

    // Convertir fechas a formato ISO para consulta
    const fechaInicioISO = new Date(fechaInicio).toISOString().split('T')[0]
    const fechaFinISO = new Date(fechaFin).toISOString().split('T')[0]

    // Consultar equipos en el rango de fechas
    const equipos = await prisma.equipos.findMany({
      where: {
        fecha: {
          gte: fechaInicioISO,
          lte: fechaFinISO
        }
      },
      orderBy: [
        { fecha: 'desc' },
        { createdAt: 'desc' }
      ]
    })

    if (equipos.length === 0) {
      return NextResponse.json(
        { success: false, message: 'No se encontraron registros en el rango de fechas especificado' },
        { status: 404 }
      )
    }

    // Crear libro de Excel
    const workbook = new ExcelJS.Workbook()
    
    // Configurar propiedades del workbook
    workbook.creator = 'Sistema de Gestión de Equipos'
    workbook.lastModifiedBy = 'Sistema de Gestión de Equipos'
    workbook.created = new Date()
    workbook.modified = new Date()
    workbook.lastPrinted = new Date()

    // Crear hoja principal - Resumen de Equipos
    const worksheet = workbook.addWorksheet('Resumen de Equipos', {
      headerFooter: {
        firstHeader: 'REPORTE DE EQUIPOS',
        firstFooter: `Generado el ${new Date().toLocaleDateString()}`
      }
    })

    // Configurar ancho de columnas
    worksheet.columns = [
      { header: 'ID', key: 'id', width: 8 },
      { header: 'FECHA', key: 'fecha', width: 12 },
      { header: 'EQUIPO', key: 'codigo', width: 20 },
      { header: 'OPERADOR', key: 'operador', width: 25 },
      { header: 'CLIENTE', key: 'cliente', width: 40 },
      { header: 'MOVIMIENTO', key: 'movimiento', width: 35 },
      { header: 'UBICACIÓN', key: 'ubicacion', width: 15 },
      { header: 'H. INICIO', key: 'horometroInicio', width: 12 },
      { header: 'H. FIN', key: 'horometroFin', width: 12 },
      { header: 'TOTAL H.', key: 'totalHorometro', width: 12 },
      { header: 'PUNTUACIÓN', key: 'puntuacion', width: 12 },
      { header: 'ESTADO', key: 'estado', width: 15 },
      { header: 'FECHA EXTINTOR', key: 'fechaExtintor', width: 15 },
      { header: 'OBSERVACIONES', key: 'observacion', width: 40 }
    ]

    // Estilizar encabezados
    const headerRow = worksheet.getRow(1)
    headerRow.height = 25
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 }
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF366092' }
    }
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' }
    headerRow.border = {
      top: { style: 'thin' },
      left: { style: 'thin' },
      bottom: { style: 'thin' },
      right: { style: 'thin' }
    }

    // Agregar datos
    equipos.forEach((equipo, index) => {
      const rowData = {
        id: equipo.id,
        fecha: new Date(equipo.fecha).toLocaleDateString(),
        codigo: equipo.codigo,
        operador: equipo.operador,
        cliente: equipo.cliente,
        movimiento: equipo.movimiento,
        ubicacion: equipo.ubicacion,
        horometroInicio: equipo.horometroInicio,
        horometroFin: equipo.horometroFin,
        totalHorometro: `${equipo.totalHorometro}H`,
        puntuacion: equipo.puntuacion ? `${equipo.puntuacion}%` : 'N/A',
        estado: equipo.requiereAccion ? 'REQUIERE ACCIÓN' : 'CORRECTO',
        fechaExtintor: equipo.fechaExtintor ? new Date(equipo.fechaExtintor).toLocaleDateString() : 'N/A',
        observacion: equipo.observacion || ''
      }

      const row = worksheet.addRow(rowData)
      
      // Estilizar filas de datos
      row.height = 20
      row.font = { size: 10 }
      row.alignment = { vertical: 'middle', wrapText: true }
      
      // Colorear filas según estado
      if (equipo.requiereAccion) {
        row.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFFDEAEA' } // Rojo claro
        }
      } else if (index % 2 === 0) {
        row.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF8F9FA' } // Gris muy claro
        }
      }

      // Agregar bordes
      row.border = {
        top: { style: 'thin', color: { argb: 'FFE5E5E5' } },
        left: { style: 'thin', color: { argb: 'FFE5E5E5' } },
        bottom: { style: 'thin', color: { argb: 'FFE5E5E5' } },
        right: { style: 'thin', color: { argb: 'FFE5E5E5' } }
      }

      // Estilo especial para columna de estado
      const estadoCell = row.getCell('estado')
      if (equipo.requiereAccion) {
        estadoCell.font = { bold: true, color: { argb: 'FFB91C1C' } }
      } else {
        estadoCell.font = { bold: true, color: { argb: 'FF059669' } }
      }
    })

    // Crear hoja de Checklist Detallado
    const checklistWorksheet = workbook.addWorksheet('Checklist Detallado')
    
    // Configurar columnas para checklist
    checklistWorksheet.columns = [
      { header: 'ID REGISTRO', key: 'registroId', width: 12 },
      { header: 'FECHA', key: 'fecha', width: 12 },
      { header: 'EQUIPO', key: 'equipo', width: 20 },
      { header: 'OPERADOR', key: 'operador', width: 25 },
      { header: 'PREGUNTA', key: 'pregunta', width: 60 },
      { header: 'RESPUESTA', key: 'respuesta', width: 15 },
      { header: 'PUNTUACIÓN TOTAL', key: 'puntuacionTotal', width: 15 }
    ]

    // Estilizar encabezados del checklist
    const checklistHeaderRow = checklistWorksheet.getRow(1)
    checklistHeaderRow.height = 25
    checklistHeaderRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 }
    checklistHeaderRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0F766E' }
    }
    checklistHeaderRow.alignment = { vertical: 'middle', horizontal: 'center' }
    checklistHeaderRow.border = {
      top: { style: 'thin' },
      left: { style: 'thin' },
      bottom: { style: 'thin' },
      right: { style: 'thin' }
    }

    // Agregar datos del checklist
    equipos.forEach(equipo => {
      if (equipo.checklist && equipo.checklist.respuestas) {
        Object.entries(equipo.checklist.respuestas).forEach(([key, value]) => {
          const rowData = {
            registroId: equipo.id,
            fecha: new Date(equipo.fecha).toLocaleDateString(),
            equipo: equipo.codigo,
            operador: equipo.operador,
            pregunta: value.texto,
            respuesta: value.respuesta?.replace('_', ' ') || 'N/A',
            puntuacionTotal: equipo.puntuacion ? `${equipo.puntuacion}%` : 'N/A'
          }

          const row = checklistWorksheet.addRow(rowData)
          row.height = 18
          row.font = { size: 9 }
          row.alignment = { vertical: 'middle', wrapText: true }

          // Colorear según respuesta
          const respuestaCell = row.getCell('respuesta')
          if (value.respuesta === 'SI') {
            respuestaCell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFDCFCE7' }
            }
            respuestaCell.font = { bold: true, color: { argb: 'FF059669' } }
          } else if (value.respuesta === 'NO') {
            respuestaCell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFFECACA' }
            }
            respuestaCell.font = { bold: true, color: { argb: 'FFDC2626' } }
          } else {
            respuestaCell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFFEF3C7' }
            }
            respuestaCell.font = { bold: true, color: { argb: 'FFD97706' } }
          }

          // Agregar bordes
          row.border = {
            top: { style: 'thin', color: { argb: 'FFE5E5E5' } },
            left: { style: 'thin', color: { argb: 'FFE5E5E5' } },
            bottom: { style: 'thin', color: { argb: 'FFE5E5E5' } },
            right: { style: 'thin', color: { argb: 'FFE5E5E5' } }
          }
        })
      }
    })

    // Crear hoja de Estadísticas
    const statsWorksheet = workbook.addWorksheet('Estadísticas')
    
    // Calcular estadísticas
    const totalRegistros = equipos.length
    const registrosConProblemas = equipos.filter(e => e.requiereAccion).length
    const registrosSinProblemas = totalRegistros - registrosConProblemas
    const puntuacionPromedio = equipos.reduce((sum, e) => sum + (e.puntuacion || 0), 0) / totalRegistros

    // Agrupar por operador
    const estadisticasPorOperador = equipos.reduce((acc, equipo) => {
      if (!acc[equipo.operador]) {
        acc[equipo.operador] = {
          total: 0,
          conProblemas: 0,
          puntuacionTotal: 0
        }
      }
      acc[equipo.operador].total++
      if (equipo.requiereAccion) acc[equipo.operador].conProblemas++
      acc[equipo.operador].puntuacionTotal += (equipo.puntuacion || 0)
      return acc
    }, {})

    // Agregar resumen general
    statsWorksheet.addRow([])
    statsWorksheet.addRow(['RESUMEN GENERAL']).font = { bold: true, size: 14 }
    statsWorksheet.addRow(['Total de registros:', totalRegistros])
    statsWorksheet.addRow(['Registros con problemas:', registrosConProblemas])
    statsWorksheet.addRow(['Registros sin problemas:', registrosSinProblemas])
    statsWorksheet.addRow(['Puntuación promedio:', `${puntuacionPromedio.toFixed(2)}%`])
    statsWorksheet.addRow([])

    // Agregar estadísticas por operador
    statsWorksheet.addRow(['ESTADÍSTICAS POR OPERADOR']).font = { bold: true, size: 14 }
    statsWorksheet.addRow(['OPERADOR', 'TOTAL REGISTROS', 'CON PROBLEMAS', 'PUNTUACIÓN PROMEDIO']).font = { bold: true }

    Object.entries(estadisticasPorOperador).forEach(([operador, stats]) => {
      const puntuacionPromedio = stats.puntuacionTotal / stats.total
      statsWorksheet.addRow([
        operador,
        stats.total,
        stats.conProblemas,
        `${puntuacionPromedio.toFixed(2)}%`
      ])
    })

    // Configurar ancho de columnas en estadísticas
    statsWorksheet.getColumn(1).width = 30
    statsWorksheet.getColumn(2).width = 20
    statsWorksheet.getColumn(3).width = 20
    statsWorksheet.getColumn(4).width = 20

    // Generar el archivo Excel
    const buffer = await workbook.xlsx.writeBuffer()

    // Crear nombre de archivo con timestamp
    const fechaActual = new Date().toISOString().split('T')[0]
    const filename = `Reporte_Equipos_${fechaInicioISO}_al_${fechaFinISO}_${fechaActual}.xlsx`

    // Retornar el archivo
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': buffer.byteLength.toString()
      }
    })

  } catch (error) {
    console.error('Error generando reporte Excel:', error)
    return NextResponse.json(
      { 
        success: false, 
        message: 'Error interno del servidor al generar el reporte',
        error: error.message 
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}