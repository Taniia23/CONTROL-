  // src/app/api/equipos/reportequipo/route.js
  import prisma from '@/lib/prisma';
  import { NextResponse } from 'next/server';
  import { promises as fs } from 'fs';
  import path from 'path';

  export const config = { api: { bodyParser: false } };

export async function POST(request) {
  // Admin (1) y operador (2) pueden crear
  const forbidden = await ensureRole(request, [1,2])
  if (forbidden) return forbidden

  try {
    const formData = await request.formData()
    const fecha = formData.get('fecha')
    const equipo = formData.get('equipo')
    const tipoRaw = formData.getAll('tipo')
    const comentarios = formData.get('comentarios') || ''
    const file = formData.get('file')

    if (!fecha || !equipo || !tipoRaw.length || !file || typeof file === 'string') {
      return NextResponse.json({ success: false, message: 'Faltan campos obligatorios' }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const fileName = `${Date.now()}_${file.name.replace(/\s/g,'_')}`
    const uploadDir = path.join(process.cwd(), 'public', 'uploads')
    await fs.mkdir(uploadDir, { recursive:true })
    await fs.writeFile(path.join(uploadDir, fileName), buffer)

    const tipo = Array.isArray(tipoRaw) ? tipoRaw.join(',') : tipoRaw
    const fotoUrl = `/uploads/${fileName}`

      const reporte = await prisma.reporteEquipo.create({
        data: { fecha, equipo, tipo, fotoUrl, comentarios }
      });

      return NextResponse.json({ success: true, data: reporte });

    } catch (error) {
      console.error('🔥 ERROR INTERNO EN REPORTE DE EQUIPO 🔥');
      if (error instanceof Error) {
        console.error('Mensaje:', error.message);
        console.error('Stack:', error.stack);
      } else {
        console.error('Error desconocido:', error);
      }

      return NextResponse.json({
        success: false,
        message: 'Error interno del servidor',
        error: error instanceof Error ? error.message : 'Unknown error'
      }, { status: 500 });
    }
  }
