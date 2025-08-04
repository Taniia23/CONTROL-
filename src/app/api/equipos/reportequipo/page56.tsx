'use client'

import { useEffect, useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import {
  RefreshCw,
  Eye,
  Trash2,
  Edit,
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Clock
} from 'lucide-react'
import Swal from 'sweetalert2'

type Equipo = {
  id: string | number | null
  fecha: string
  cliente: string
  movimiento: string
  codigo: string
  horometroInicio: string
  horometroFin: string
  totalHorometro: string
  ubicacion: string
  operador: string
  observacion?: string
  checklist?: any
  fechaExtintor?: string
  puntuacion?: number
  requiereAccion?: boolean
  createdAt?: string
  estatus?: 'BORRADOR' | 'FINALIZADO'
}

export default function AdminBorradoresPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [equipos, setEquipos] = useState<Equipo[]>([])
  const [loading, setLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [viewingEquipo, setViewingEquipo] = useState<Equipo | null>(null)
  const [viewModalOpen, setViewModalOpen] = useState(false)
  const isAdmin = session?.user?.roleId === 1

  useEffect(() => {
    if (status === 'loading') return
    if (!isAdmin) {
      router.replace('/') // no autorizado
    } else {
      fetchBorradores(1)
    }
  }, [session, status])

  const fetchBorradores = async (page = 1) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        estatus: 'BORRADOR',
        orderBy: 'fechaCreacion',
        orderDirection: 'desc'
      })
      const res = await fetch(`/api/equipos?${params}`)
      const data = await res.json()
      if (data.success) {
        setEquipos(data.data)
        setCurrentPage(data.pagination.page)
        setTotalPages(data.pagination.totalPages)
      } else {
        Swal.fire({
          title: 'Error',
          text: data.message || 'No se pudo cargar borradores',
          icon: 'error'
        })
      }
    } catch (err) {
      console.error(err)
      Swal.fire({
        title: 'Error de conexión',
        text: 'No se pudo obtener los registros.',
        icon: 'error'
      })
    } finally {
      setLoading(false)
    }
  }

  const deleteEquipo = async (id: string | number) => {
    const result = await Swal.fire({
      title: '¿Eliminar borrador?',
      text: 'Esto no se puede deshacer.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#EF4444'
    })
    if (!result.isConfirmed) return
    try {
      const response = await fetch(`/api/equipos/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      })
      const text = await response.text()
      const data = text ? JSON.parse(text) : {}
      if (data.success) {
        await Swal.fire({
          title: 'Eliminado',
          text: 'Borrador eliminado.',
          icon: 'success',
          timer: 1500,
          showConfirmButton: false
        })
        fetchBorradores(currentPage)
      } else {
        Swal.fire({
          title: 'Error',
          text: data.message || 'No se pudo eliminar.',
          icon: 'error'
        })
      }
    } catch (err) {
      console.error(err)
      Swal.fire({
        title: 'Error',
        text: 'Falló la eliminación.',
        icon: 'error'
      })
    }
  }

  const viewEquipo = (equipo: Equipo) => {
    setViewingEquipo(equipo)
    setViewModalOpen(true)
  }

  if (status === 'loading' || !isAdmin) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
          <span className="text-gray-600">Verificando permisos...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-full mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold">Borradores de Equipos</h1>
            <p className="text-sm text-gray-600">Solo visible para administradores. Registros con estatus BORRADOR.</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded text-sm flex items-center"
            >
              Cerrar sesión
            </button>
            <button
              onClick={() => fetchBorradores(1)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm flex items-center"
            >
              <RefreshCw className="w-4 h-4 mr-1" />
              Refrescar
            </button>
          </div>
        </div>

        <div className="bg-white rounded shadow overflow-hidden">
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 sticky top-0">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">FECHA</th>
                  <th className="px-4 py-3 text-left font-medium">CLIENTE</th>
                  <th className="px-4 py-3 text-left font-medium">EQUIPO</th>
                  <th className="px-4 py-3 text-left font-medium">OPERADOR</th>
                  <th className="px-4 py-3 text-left font-medium">HORAS</th>
                  <th className="px-4 py-3 text-left font-medium">ESTADO</th>
                  <th className="px-4 py-3 text-left font-medium">ACCIONES</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />
                        <span>Cargando borradores...</span>
                      </div>
                    </td>
                  </tr>
                ) : equipos.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-gray-500">
                      No hay borradores
                    </td>
                  </tr>
                ) : (
                  equipos.map((equipo, idx) => (
                    <tr
                      key={equipo.id ?? idx}
                      className={`border-b last:border-b-0 hover:bg-gray-50 ${
                        idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                      }`}
                    >
                      <td className="px-4 py-3 font-mono text-xs">
                        {new Date(equipo.fecha).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 break-words">{equipo.cliente}</td>
                      <td className="px-4 py-3 font-mono">{equipo.codigo}</td>
                      <td className="px-4 py-3">{equipo.operador}</td>
                      <td className="px-4 py-3">{equipo.totalHorometro}H</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <AlertTriangle className="w-4 h-4 text-yellow-600" />
                          <span className="text-xs font-semibold px-2 py-1 bg-yellow-100 rounded">
                            {equipo.estatus}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => viewEquipo(equipo)}
                            className="p-1 text-blue-600 hover:bg-blue-100 rounded"
                            title="Ver"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {equipo.estatus === 'BORRADOR' && (
                            <button
                              onClick={() => router.push(`/equipos?equipo=${encodeURIComponent(String(equipo.codigo))}`)}
                              className="p-1 text-yellow-600 hover:bg-yellow-100 rounded"
                              title="Editar"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => equipo.id != null && deleteEquipo(equipo.id)}
                            className="p-1 text-red-600 hover:bg-red-100 rounded"
                            title="Eliminar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Paginación */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t">
              <div className="text-sm text-gray-700">
                Página {currentPage} de {totalPages}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => currentPage > 1 && fetchBorradores(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border rounded disabled:opacity-50 flex items-center gap-1"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Anterior
                </button>
                <button
                  onClick={() => currentPage < totalPages && fetchBorradores(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 border rounded disabled:opacity-50 flex items-center gap-1"
                >
                  Siguiente
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal ver detalle */}
        {viewModalOpen && viewingEquipo && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-3xl w-full overflow-auto shadow-lg">
              <div className="flex justify-between items-center border-b px-6 py-4">
                <div>
                  <h2 className="text-lg font-bold">Detalle del Borrador</h2>
                  <p className="text-xs text-gray-500">
                    {viewingEquipo.codigo} - {new Date(viewingEquipo.fecha).toLocaleDateString()}
                  </p>
                </div>
                <button onClick={() => setViewModalOpen(false)} className="text-gray-600">
                  ✕
                </button>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="border p-3 rounded">
                  <label className="block text-xs font-medium text-gray-600">FECHA</label>
                  <p>{new Date(viewingEquipo.fecha).toLocaleDateString()}</p>
                </div>
                <div className="border p-3 rounded">
                  <label className="block text-xs font-medium text-gray-600">OPERADOR</label>
                  <p>{viewingEquipo.operador}</p>
                </div>
                <div className="border p-3 rounded">
                  <label className="block text-xs font-medium text-gray-600">EQUIPO</label>
                  <p>{viewingEquipo.codigo}</p>
                </div>
                <div className="border p-3 rounded">
                  <label className="block text-xs font-medium text-gray-600">UBICACIÓN</label>
                  <p>{viewingEquipo.ubicacion}</p>
                </div>
                <div className="border p-3 rounded col-span-1 md:col-span-2">
                  <label className="block text-xs font-medium text-gray-600">CLIENTE</label>
                  <p>{viewingEquipo.cliente}</p>
                </div>
                {viewingEquipo.observacion && (
                  <div className="border p-3 rounded col-span-1 md:col-span-2">
                    <label className="block text-xs font-medium text-gray-600">OBSERVACIONES</label>
                    <p>{viewingEquipo.observacion}</p>
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-2 px-6 py-4 border-t">
                <button
                  onClick={() => setViewModalOpen(false)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
