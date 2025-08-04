'use client'

import { useState, useEffect, useRef, Fragment } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useSearchParams, useRouter } from 'next/navigation'
import {
  Plus,
  Search,
  RefreshCw,
  Eye,
  Trash2,
  Save,
  X,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Settings,
  Clock,
  Activity,
  Menu,
  Edit
} from 'lucide-react'
import Swal from 'sweetalert2'

declare module 'next-auth' {
  interface Session {
    user?: {
      name?: string | null
      email?: string | null
      roleId?: number | null
      username?: string | null
    }
  }
  interface User {
    roleId?: number | null
  }
}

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
  HorometroAnterior: string
  estatus?: 'BORRADOR' | 'FINALIZADO'
}

export default function EquiposPage() {
  // -------------------- Sesión, router y params --------------------
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const equipoParam = searchParams.get('equipo')

  // -------------------- Estados principales --------------------
  const [equipoChecklist, setEquipoChecklist] = useState<string>('')
  const [verSoloIncompletos, setVerSoloIncompletos] = useState(false)
  const [selectedEquipoId, setSelectedEquipoId] = useState<number | null>(null)
  const horometroAnteriorRef = useRef<string>('0')

  const [mostrarChecklist, setMostrarChecklist] = useState(false)
  const [showChecklist, setShowChecklist] = useState(false)
  const [showReporteEquipo, setShowReporteEquipo] = useState(false)

  const [equipos, setEquipos] = useState<Equipo[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingPredata, setLoadingPredata] = useState(false)

  const [viewModalOpen, setViewModalOpen] = useState(false)
  const [viewingEquipo, setViewingEquipo] = useState<Equipo | null>(null)

  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [currentStep, setCurrentStep] = useState(1)
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const [showForm, setShowForm] = useState(false)

  // -------------------- Reportes de equipo (nueva sección solo admin) --------------------
  const [reportesEquipo, setReportesEquipo] = useState<any[]>([])
  const [loadingReportesEquipo, setLoadingReportesEquipo] = useState(false)
  const [showReportesEquipoSection, setShowReportesEquipoSection] = useState(false)
  const [reportesPage, setReportesPage] = useState(1)
  const [reportesTotalPages, setReportesTotalPages] = useState(1)

  // -------------------- Reporte de equipo --------------------
  const [mostrarCamara, setMostrarCamara] = useState(false)
  const [camStream, setCamStream] = useState<MediaStream | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [reporteEquipoFecha, setReporteEquipoFecha] = useState('')
  const [reporteEquipoCodigo, setReporteEquipoCodigo] = useState('')
  const [reporteEquipoTipo, setReporteEquipoTipo] = useState<string[]>([])
  const [reporteEquipoFoto, setReporteEquipoFoto] = useState<File | null>(null)
  const [reporteEquipoFotoPreview, setReporteEquipoFotoPreview] = useState<string | null>(null)
  const [reporteEquipoComentarios, setReporteEquipoComentarios] = useState('')
  const [guardandoReporteEquipo, setGuardandoReporteEquipo] = useState(false)
  const [faltaHorometro, setFaltaHorometro] = useState(false)

  // -------------------- Reporte Excel --------------------
  const [showReportModal, setShowReportModal] = useState(false)
  const [reportDateRange, setReportDateRange] = useState({
    fechaInicio: '',
    fechaFin: ''
  })
  const [generatingReport, setGeneratingReport] = useState(false)

  // -------------------- Usuario y permisos --------------------
  const [usuarioSesion, setUsuarioSesion] = useState<string | null>(null)
  const [userRole, setUserRole] = useState<number | null>(null)
  const [isSessionReady, setIsSessionReady] = useState(false)

  const roleId = session?.user?.roleId ?? userRole
  const isAdmin = roleId === 1
  const isOperador = roleId === 2
  const canCreateRecords = isSessionReady && (isAdmin || isOperador)
  const canDeleteRecords = isSessionReady && isAdmin
  const canGenerateReports = isSessionReady && isAdmin

  // -------------------- Edición --------------------
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editEquipoData, setEditEquipoData] = useState<Equipo | null>(null)
  const [savingEdit, setSavingEdit] = useState(false)

  // -------------------- Formulario --------------------
  const initialForm = {
    id: null as string | number | null,
    fecha: '',
    cliente: '',
    movimiento: '',
    codigo: '',
    horometroInicio: '',
    horometroFin: '0.0',
    totalHorometro: '0.0',
    ubicacion: '',
    operador: '',
    HorometroAnterior: '',
    observacion: ''
  }
  const [formData, setFormData] = useState(initialForm)

  // -------------------- Clientes y equipos --------------------
  const [clientes, setClientes] = useState<string[]>([
    'ALMAPAC01',
    'INGENIO CENTRAL AZUCARERO JIBOA, S.A. DE C.V.',
    'INGENIO EL ANGEL, S.A.DE C.V.',
    'ARROCERA OMOA, S.A. DE C.V.',
    'IMPORTADORES AGROPECUARIOS',
    'BORIS EDGARDO MELGAR JOYA',
    'ADM EL SALVADOR, LTDA. DE C.V.',
    'A & M INVERSIONES S.A. DE C.V.',
    'GUEVARA SANCHEZ INVERSIONES SA DE CV',
    'TALLERES MONDINI SA DE CV',
    'OPP FILM EL SALVADOR, S. A. DE C. V.',
    'PROJEKTCA LATIN AMERIKA INC, S.A. DE C.V.',
    'MANUCHAR DE EL SALVADOR S.A DE C.V',
    'AUTOCENTRO, S.A DE C.V.',
    'TMCA EL SALVADOR SA DE CV',
    'AMCOR RIGID PACKAGING CENTRO AMERICA SA DE CV',
    'AMCOR RIGID PACKAGING EL SALVADOR, S.A DE C.V',
    'CARIBEX WORLWIDE EL SALVADOR SA DE CV',
    'NSB, S.A. DE C.V.',
    'SOFTCARE EL SALVADOR LIMITADA DE CAPITAL VARIABLE',
    'TECNO SUPPLIER EL SALVADOR SA DE CV',
    'CZARNIKOW GROUP LIMITED',
    'DISTRIBUIDORA DE AUTOMOVILES SA DE CV',
    'AUTOMAX SA DE CV',
    'COMPAÑÍA AZUCARERA SALVADOREÑA SA DE CV',
    'ALMAPAC S.A DE C.V',
    'IMPORTADORES AGROPECUARIOS, S.A. DE C.V.',
    'HOLCIM EL SALVADOR, S.A. DE C.V.'
  ])
  const [nuevoCliente, setNuevoCliente] = useState<string>('')

  const equiposDisponibles = [
    'MC TOYOTA 1',
    'MC TOYOTA 2',
    'MC TOYOTA 3',
    'MC CAT',
    'MC TOYOTA 5TM',
    'EQUIPO FRONTAL CAT 1',
    'EQUIPO FRONTAL CAT 2',
    'EQUIPO FRONTAL CAT 3',
    'EQUIPO FRONTAL JHON DEER K1',
    'MC TOYOTA 4',
    'EQUIPO ARQUILER',
    'MC TOYOTA 5'
  ]

  const toUpperCase = (value: string) => value.toUpperCase()

  // -------------------- Checklist --------------------
  const checklistActividades = [
    '¿CUMPLE CON NIVEL ADECUADO DE ACEITE HIDRÁULICO?',
    '¿SE CONFIRMA AUSENCIA DE FUGA DE FLUIDOS?',
    '¿BALEROS DE MÁSTIL ESTÁN EN BUEN ESTADO?',
    '¿MANGUERAS HIDRÁULICAS EN BUEN ESTADO?',
    '¿NIVEL DE LÍQUIDO DE BATERÍA ES EL INDICADO?',
    '¿NIVEL DE AGUA DE RADIADOR ES EL INDICADO?',
    '¿FILTRO DE AIRE EN BUENAS CONDICIONES?',
    '¿REALIZÓ PRUEBA DE LUCES DELANTERAS?',
    '¿FUNCIONA LUZ ESTROBOSCÓPICA?',
    '¿REALIZÓ PRUEBA DE FRENOS PEDAL?',
    '¿REALIZÓ INSPECCIÓN DE SOLUCIÓN DE FRENOS?',
    '¿REALIZÓ PRUEBA MARCHA ADELANTE?',
    '¿REALIZÓ PRUEBA MARCHA REVERSA?',
    '¿REALIZÓ PRUEBA DE DESPLAZAMIENTO HORIZONTAL TORRE?',
    '¿REALIZÓ PRUEBA PALANCAS HIDRÁULICAS?',
    '¿REALIZÓ LIMPIEZA CUERPO DE EQUIPO?',
    '¿LAS LLANTAS ESTÁN EN BUEN ESTADO?',
    '¿REALIZÓ CHEQUEO DE CARGA DE EXTINTOR?'
  ]
  const [checklistRespuestas, setChecklistRespuestas] = useState<Record<number, string | null>>(
    Object.fromEntries(checklistActividades.map((_, i) => [i, null]))
  )
  const [fechaExtintor, setFechaExtintor] = useState('')

  const [searchFilters, setSearchFilters] = useState({
    cliente: '',
    movimiento: '',
    operador: ''
  })

  // -------------------- Efectos --------------------
  useEffect(() => {
    if (status === 'loading') {
      setIsSessionReady(false)
      return
    }
    if (status === 'authenticated' && session?.user) {
      setUsuarioSesion(session.user.name || session.user.username || '')
      setUserRole(session.user.roleId || null)
      setIsSessionReady(true)
    } else if (status === 'unauthenticated') {
      setIsSessionReady(true)
      setUserRole(null)
      setUsuarioSesion(null)
    }
  }, [session, status])

  useEffect(() => {
    if (equipoParam && !showForm && canCreateRecords && session?.user) {
      startNewEntry(equipoParam)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [equipoParam, showForm, canCreateRecords, session])

  useEffect(() => {
    if (isSessionReady) {
      // debug si quieres
    }
  }, [userRole, isAdmin, isOperador, canCreateRecords, canDeleteRecords, canGenerateReports, isSessionReady])

  // -------------------- Helpers --------------------
  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleAddCliente = () => {
    const trimmed = nuevoCliente.trim()
    if (!trimmed) return
    if (clientes.includes(trimmed)) {
      alert('El cliente ya existe.')
      return
    }
    setClientes(prev => [...prev, trimmed])
    setNuevoCliente('')
  }

  const handleRemoveCliente = (cliente: string) => {
    setClientes(prev => prev.filter(c => c !== cliente))
    if (formData.cliente === cliente) {
      setFormData(prev => ({ ...prev, cliente: '' }))
    }
  }

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setSearchFilters(prev => ({ ...prev, [name]: toUpperCase(value) }))
  }

  const sanitizeNumericInput = (value: string) => {
    let sanitized = value.replace(/[^0-9.]/g, '')
    const parts = sanitized.split('.')
    if (parts.length > 2) {
      sanitized = parts[0] + '.' + parts.slice(1).join('')
    }
    return sanitized
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target as any
    if (name === 'horometroInicio' || name === 'horometroFin') {
      const numericValue = sanitizeNumericInput(value)
      setFormData(prev => ({ ...prev, [name]: numericValue }))
    } else {
      const upperValue = ['observacion'].includes(name) ? value : toUpperCase(value)
      setFormData(prev => ({ ...prev, [name]: upperValue }))
    }
  }

  const handleKeyDownNumbersOnly = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const allowedKeys = ['Backspace', 'ArrowLeft', 'ArrowRight', 'Delete', 'Tab', 'Home', 'End']
    const isNumber = /[0-9]/.test(e.key)
    const isDecimalSeparator = e.key === '.'
    const hasDecimalAlready = e.currentTarget.value.includes('.')
    if (!isNumber && !(isDecimalSeparator && !hasDecimalAlready) && !allowedKeys.includes(e.key)) {
      e.preventDefault()
    }
  }

  const clearUrlParams = () => {
    try {
      if (typeof window !== 'undefined' && window.history && window.history.replaceState) {
        const url = new URL(window.location.href)
        url.searchParams.delete('equipo')
        window.history.replaceState({}, '', url.pathname + url.search)
      }
      setTimeout(() => {
        router.replace(window.location.pathname, { scroll: false })
      }, 100)
    } catch (err) {
      console.error('Error limpiando URL', err)
      try {
        router.replace(window.location.pathname)
      } catch {}
    }
  }

  // -------------------- Nuevos helpers para checklist --------------------
  const resolveEquipoIdDesdeCodigo = async (codigo: string) => {
    try {
      const response = await fetch(`/api/equipos/ultimo/${encodeURIComponent(codigo)}`)
      const data = await response.json()
      if (data.success && data.data?.id != null) {
        return data.data.id
      }
      return null
    } catch (err) {
      console.error('Error resolviendo equipoId por código:', err)
      return null
    }
  }

  // -------------------- Reporte Excel --------------------
  const openReportModal = () => {
    const today = new Date().toISOString().split('T')[0]
    const lastMonth = new Date()
    lastMonth.setMonth(lastMonth.getMonth() - 1)
    const lastMonthStr = lastMonth.toISOString().split('T')[0]
    setReportDateRange({
      fechaInicio: lastMonthStr,
      fechaFin: today
    })
    setShowReportModal(true)
  }

  const generateExcelReport = async () => {
    if (!reportDateRange.fechaInicio || !reportDateRange.fechaFin) {
      await Swal.fire({
        title: 'Fechas Requeridas',
        text: 'Debe seleccionar fecha de inicio y fin para generar el reporte',
        icon: 'warning',
        confirmButtonText: 'Entendido',
        confirmButtonColor: '#F59E0B'
      })
      return
    }
    if (new Date(reportDateRange.fechaInicio) > new Date(reportDateRange.fechaFin)) {
      await Swal.fire({
        title: 'Fechas Inválidas',
        text: 'La fecha de inicio debe ser menor o igual a la fecha de fin',
        icon: 'error',
        confirmButtonText: 'Corregir',
        confirmButtonColor: '#EF4444'
      })
      return
    }

    setGeneratingReport(true)
    try {
      const response = await fetch('/api/equipos/export-excel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reportDateRange)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Error al generar el reporte')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      const contentDisposition = response.headers.get('Content-Disposition')
      const filename = contentDisposition
        ? contentDisposition.split('filename=')[1].replace(/"/g, '')
        : `Reporte_Equipos_${reportDateRange.fechaInicio}_al_${reportDateRange.fechaFin}.xlsx`
      link.download = filename
      document.body.appendChild(link)
      link.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(link)
      setShowReportModal(false)
      await Swal.fire({
        title: 'Reporte Generado',
        text: 'El reporte de Excel se ha descargado exitosamente',
        icon: 'success',
        timer: 3000,
        showConfirmButton: false
      })
    } catch (error) {
      console.error('Error al generar reporte:', error)
      await Swal.fire({
        title: 'Error al Generar Reporte',
        text: 'No se pudo generar el reporte de Excel',
        icon: 'error',
        confirmButtonText: 'Aceptar',
        confirmButtonColor: '#EF4444'
      })
    } finally {
      setGeneratingReport(false)
    }
  }

  // -------------------- Fetch y CRUD --------------------
  const fetchLastEquipoRecord = async (codigoEquipo: string) => {
    setLoadingPredata(true)
    try {
      const response = await fetch(`/api/equipos/ultimo/${encodeURIComponent(codigoEquipo)}`)
      const data = await response.json()
      if (data.success) {
        return data.data
      } else {
        await Swal.fire({
          title: 'Sin Registros Anteriores',
          text: `No se encontraron registros previos para el equipo ${codigoEquipo.toUpperCase()}. Se creará un registro nuevo.`,
          icon: 'info',
          confirmButtonText: 'Entendido',
          confirmButtonColor: '#3B82F6'
        })
        return null
      }
    } catch (error) {
      console.error('Error al obtener último registro:', error)
      await Swal.fire({
        title: 'Error',
        text: 'Error al consultar registros anteriores. Continuando con registro nuevo.',
        icon: 'error',
        confirmButtonText: 'Aceptar',
        confirmButtonColor: '#EF4444'
      })
      return null
    } finally {
      setLoadingPredata(false)
    }
  }

  const fetchEquipos = async (page = 1) => {
    setLoading(true)
    try {
      const operador = roleId === 1 ? '' : session?.user?.username || ''
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        operador,
        orderBy: 'fechaCreacion',
        orderDirection: 'desc',
        ...Object.entries(searchFilters).reduce<Record<string, string>>((acc, [key, value]) => {
          if (value) acc[key] = value
          return acc
        }, {})
      })
      const response = await fetch(`/api/equipos?${params}`)
      const data = await response.json()
      if (data.success) {
        setEquipos(data.data)
        setTotalPages(data.pagination.totalPages)
        setCurrentPage(data.pagination.page)
      }
    } catch (error) {
      console.error('Error al cargar equipos:', error)
      await Swal.fire({
        title: 'Error',
        text: 'Error al cargar los registros',
        icon: 'error',
        confirmButtonText: 'Aceptar',
        confirmButtonColor: '#EF4444'
      })
    } finally {
      setLoading(false)
    }
  }

  const deleteEquipo = async (id: string | number) => {
    const result = await Swal.fire({
      title: '¿Está seguro que desea eliminar?',
      text: 'Esta acción no se puede deshacer y eliminará permanentemente el registro',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, Eliminar',
      cancelButtonText: 'No, Cancelar',
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#6B7280',
      reverseButtons: true
    })
    if (!result.isConfirmed) return
    setLoading(true)
    try {
      const response = await fetch(`/api/equipos/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      })
      const text = await response.text()
      const data = text ? JSON.parse(text) : {}
      if (data.success) {
        fetchEquipos(currentPage)
        await Swal.fire({
          title: 'Eliminado',
          text: 'El registro ha sido eliminado exitosamente',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        })
      } else {
        await Swal.fire({
          title: 'Error',
          text: data.message || 'Error al eliminar el registro',
          icon: 'error',
          confirmButtonText: 'Aceptar',
          confirmButtonColor: '#EF4444'
        })
      }
    } catch (error) {
      console.error('Error al eliminar:', error)
      await Swal.fire({
        title: 'Error de Conexión',
        text: 'No se pudo eliminar el registro. Verifique su conexión.',
        icon: 'error',
        confirmButtonText: 'Aceptar',
        confirmButtonColor: '#EF4444'
      })
    } finally {
      setLoading(false)
    }
  }

  // -------------------- Fetch reportes de equipo (solo admin) --------------------
  const fetchReportesEquipo = async (page = 1) => {
    if (!isAdmin) return
    setLoadingReportesEquipo(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10'
      })
      const res = await fetch(`/api/equipos/reportequipo?${params.toString()}`)
      const data = await res.json()
      if (data.success) {
        setReportesEquipo(data.data)
        setReportesPage(data.pagination.page)
        setReportesTotalPages(data.pagination.totalPages)
      } else {
        throw new Error(data.message || 'Error cargando reportes')
      }
    } catch (err) {
      console.error('Error cargando reportes de equipo:', err)
      await Swal.fire({
        title: 'Error',
        text: 'No se pudieron cargar los reportes de equipo',
        icon: 'error',
        confirmButtonText: 'Aceptar',
        confirmButtonColor: '#EF4444'
      })
    } finally {
      setLoadingReportesEquipo(false)
    }
  }

  // -------------------- Lógica de formulario --------------------
  useEffect(() => {
    const inicio = parseFloat(formData.horometroInicio)
    const fin = parseFloat(formData.horometroFin)
    if (!formData.id) {
      if (isNaN(inicio)) {
        setFormData(prev => ({ ...prev, totalHorometro: '0.0' }))
        return
      }
      if (!isNaN(fin)) {
        const total = fin - inicio
        setFormData(prev => ({ ...prev, totalHorometro: total >= 0 ? total.toFixed(1) : '0.0' }))
      } else {
        setFormData(prev => ({ ...prev, totalHorometro: '0.0' }))
      }
    } else {
      if (!isNaN(inicio) && !isNaN(fin)) {
        const total = fin - inicio
        setFormData(prev => ({ ...prev, totalHorometro: total >= 0 ? total.toFixed(1) : '' }))
      } else {
        setFormData(prev => ({ ...prev, totalHorometro: '' }))
      }
    }
  }, [formData.horometroInicio, formData.horometroFin, formData.id])

  const applyFilters = () => {
    setCurrentPage(1)
    fetchEquipos(1)
  }

  const clearFilters = () => {
    setSearchFilters({
      cliente: '',
      movimiento: '',
      operador: ''
    })
    setCurrentPage(1)
    setTimeout(() => fetchEquipos(1), 100)
  }

  const startNewEntry = async (preloadCodigo?: string) => {
    const today = new Date().toISOString().split('T')[0]
    const codigoToLoad = preloadCodigo || equipoParam
    let lastRecord: any = null

    let initialData = {
      ...formData,
      fecha: today,
      operador: session?.user?.username || session?.user?.name || ''
    }

    if (codigoToLoad) {
      try {
        lastRecord = await fetchLastEquipoRecord(codigoToLoad)
        const ultimoHorometro = lastRecord?.horometroFin ?? '0'
        horometroAnteriorRef.current = ultimoHorometro
        initialData = {
          ...initialData,
          codigo: lastRecord?.codigo?.toUpperCase() ?? '',
          horometroInicio: ultimoHorometro
        }
        if (lastRecord?.fechaExtintor) {
          const fechaExtintorFormateada = new Date(lastRecord.fechaExtintor).toISOString().split('T')[0]
          setFechaExtintor(fechaExtintorFormateada)
        }
        await Swal.fire({
          title: 'Datos Precargados',
          html: `
            <div class="text-left">
              <p><strong>Equipo:</strong> ${lastRecord.codigo}</p>
              <p><strong>Horómetro Anterior:</strong> ${ultimoHorometro}</p>
              <p><strong>Horómetro Inicio:</strong> ${ultimoHorometro}</p>
            </div>
          `,
          icon: 'success',
          timer: 3000,
          showConfirmButton: false
        })
      } catch (error) {
        console.error('Error cargando datos anteriores:', error)
      }
    }

    setFormData(initialData)
    setCurrentStep(1)
    setShowForm(true)
    setChecklistRespuestas(Object.fromEntries(checklistActividades.map((_, i) => [i, null])))
    if (!lastRecord?.fechaExtintor) setFechaExtintor('')
  }

  const cancelEntry = async () => {
    const result = await Swal.fire({
      title: '¿Está seguro que desea cancelar?',
      text: 'Se perderán todos los datos ingresados en el formulario',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, Cancelar',
      cancelButtonText: 'No, Continuar',
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#6B7280',
      reverseButtons: true
    })
    if (result.isConfirmed) {
      setShowForm(false)
      setCurrentStep(1)
      setFormData(initialForm)
      setChecklistRespuestas(Object.fromEntries(checklistActividades.map((_, i) => [i, null])))
      setFechaExtintor('')
      clearUrlParams()
      await Swal.fire({
        title: 'Cancelado',
        text: 'El formulario ha sido cancelado',
        icon: 'info',
        timer: 1500,
        showConfirmButton: false
      })
    }
  }

  const nextStep = async () => {
    const requiredFields = [
      'fecha',
      'cliente',
      'movimiento',
      'codigo',
      'horometroInicio',
      ...(formData.id ? ['horometroFin'] : []),
      'ubicacion',
      'operador'
    ] as const
    const missingFields = requiredFields.filter(field => !formData[field as keyof typeof formData])
    if (missingFields.length > 0) {
      await Swal.fire({
        title: 'Campos Requeridos',
        text: 'Complete todos los campos obligatorios antes de continuar',
        icon: 'warning',
        confirmButtonText: 'Entendido',
        confirmButtonColor: '#F59E0B'
      })
      return
    }

    const horometroInicioNum = parseFloat(formData.horometroInicio)
    const horometroFinNum = parseFloat(formData.horometroFin)

    if (formData.id) {
      if (isNaN(horometroInicioNum) || isNaN(horometroFinNum)) {
        await Swal.fire({
          title: 'Valores Inválidos',
          text: 'Ingrese valores numéricos válidos para los horómetros',
          icon: 'error',
          confirmButtonText: 'Corregir',
          confirmButtonColor: '#EF4444'
        })
        return
      }
      if (horometroFinNum <= horometroInicioNum) {
        await Swal.fire({
          title: 'Error en Horómetros',
          text: 'El Horómetro Fin debe ser mayor que el Horómetro Inicio',
          icon: 'error',
          confirmButtonText: 'Corregir',
          confirmButtonColor: '#EF4444'
        })
        return
      }
    }

    setCurrentStep(2)
  }

  const estructurarChecklist = () => {
    const respuestas = Object.values(checklistRespuestas)
    const respuestasSI = respuestas.filter(r => r === 'SI').length
    const respuestasNO = respuestas.filter(r => r === 'NO').length
    const respuestasNoAplica = respuestas.filter(r => r === 'NO_APLICA').length
    const respuestasValidas = respuestasSI + respuestasNO
    const puntuacion = respuestasValidas > 0 ? Math.round((respuestasSI / respuestasValidas) * 100) : 0

    const checklistData: any = {
      metadata: {
        fechaInspeccion: new Date().toISOString(),
        operador: formData.operador.toUpperCase(),
        equipoCodigo: (equipoChecklist || formData.codigo || '').toUpperCase(),
        turnoFecha: formData.fecha,
        totalPreguntas: checklistActividades.length,
        respuestasSI,
        respuestasNO,
        respuestasNoAplica,
        puntuacion
      },
      respuestas: {} as Record<string, { texto: string; respuesta: string | null }>,
      problemasDetectados: [] as Array<{ numero: number; pregunta: string; descripcion: string }>,
      recomendaciones: [] as string[]
    }

    checklistActividades.forEach((pregunta, index) => {
      const respuesta = checklistRespuestas[index]
      checklistData.respuestas[`pregunta_${index + 1}`] = {
        texto: pregunta,
        respuesta
      }
      if (respuesta === 'NO') {
        checklistData.problemasDetectados.push({
          numero: index + 1,
          pregunta,
          descripcion: `PROBLEMA DETECTADO: ${pregunta}`
        })
      }
    })

    if (checklistData.problemasDetectados.length > 0) {
      checklistData.recomendaciones.push('REVISAR Y CORREGIR LOS PROBLEMAS DETECTADOS ANTES DEL PRÓXIMO USO')
    }
    if (checklistData.problemasDetectados.length > 3) {
      checklistData.recomendaciones.push('EQUIPO REQUIERE MANTENIMIENTO INMEDIATO')
    } else if (checklistData.problemasDetectados.length > 0) {
      checklistData.recomendaciones.push('PROGRAMAR MANTENIMIENTO PREVENTIVO')
    }
    if (puntuacion >= 90) {
      checklistData.recomendaciones.push('EQUIPO EN EXCELENTES CONDICIONES')
    } else if (puntuacion >= 70) {
      checklistData.recomendaciones.push('EQUIPO EN CONDICIONES ACEPTABLES')
    } else {
      checklistData.recomendaciones.push('EQUIPO REQUIERE ATENCIÓN INMEDIATA')
    }

    return { checklistData, puntuacion, requiereAccion: checklistData.problemasDetectados.length > 0 }
  }

  const saveReporteEquipo = async () => {
    if (!reporteEquipoFecha || !reporteEquipoCodigo || reporteEquipoTipo.length === 0 || !reporteEquipoFoto) {
      await Swal.fire({
        title: 'Faltan campos obligatorios',
        text: 'Completa todos los campos marcados con *',
        icon: 'warning',
        confirmButtonText: 'Ok',
        confirmButtonColor: '#F59E0B'
      })
      return
    }
    setGuardandoReporteEquipo(true)
    try {
      const formDataLocal = new FormData()
      formDataLocal.append('fecha', reporteEquipoFecha)
      formDataLocal.append('equipo', reporteEquipoCodigo)
      reporteEquipoTipo.forEach(t => formDataLocal.append('tipo', t))
      formDataLocal.append('comentarios', reporteEquipoComentarios)
      formDataLocal.append('file', reporteEquipoFoto)

      const response = await fetch('/api/equipos/reportequipo', {
        method: 'POST',
        body: formDataLocal
      })
      const data = await response.json()
      if (data.success) {
        setShowReporteEquipo(false)
        setReporteEquipoFecha('')
        setReporteEquipoCodigo('')
        setReporteEquipoTipo([])
        setReporteEquipoFoto(null)
        setReporteEquipoComentarios('')
        setReporteEquipoFotoPreview(null)
        await Swal.fire({
          title: 'Reporte guardado',
          text: 'El reporte se guardó correctamente.',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        })
      } else {
        throw new Error(data.message || 'Error al guardar')
      }
    } catch (err) {
      let errorMessage = 'No se pudo guardar el reporte'
      if (err instanceof Error) errorMessage = err.message
      else if (typeof err === 'string') errorMessage = err
      await Swal.fire({
        title: 'Error',
        text: errorMessage,
        icon: 'error',
        confirmButtonText: 'Aceptar',
        confirmButtonColor: '#EF4444'
      })
    } finally {
      setGuardandoReporteEquipo(false)
    }
  }

  const saveChecklist = async () => {
    if (!equipoChecklist) {
      await Swal.fire({
        title: 'Equipo requerido',
        text: 'Debe seleccionar un equipo para guardar el checklist',
        icon: 'warning',
        confirmButtonText: 'Seleccionar',
        confirmButtonColor: '#F59E0B'
      })
      return
    }
    const checklistCompleto = Object.values(checklistRespuestas).every(r => r !== null)
    if (!checklistCompleto) {
      await Swal.fire({
        title: 'Checklist Incompleto',
        text: 'Complete todas las preguntas antes de guardar',
        icon: 'warning',
        confirmButtonText: 'Completar',
        confirmButtonColor: '#F59E0B'
      })
      return
    }
    if (!fechaExtintor) {
      await Swal.fire({
        title: 'Fecha del Extintor',
        text: 'Ingrese la fecha de carga del extintor',
        icon: 'warning',
        confirmButtonText: 'Corregir',
        confirmButtonColor: '#F59E0B'
      })
      return
    }

    const confirmResult = await Swal.fire({
      title: '¿Está seguro que desea guardar?',
      text: 'Se guardará el checklist con toda la información proporcionada',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, Guardar',
      cancelButtonText: 'No, Revisar',
      confirmButtonColor: '#10B981',
      cancelButtonColor: '#6B7280',
      reverseButtons: true
    })
    if (!confirmResult.isConfirmed) return

    setLoading(true)
    try {
      // resolver equipoId si no se tiene
      let equipoIdToSend = selectedEquipoId
      if (!equipoIdToSend) {
        const resolved = await resolveEquipoIdDesdeCodigo(equipoChecklist.toUpperCase())
        if (resolved) {
          equipoIdToSend = resolved
          setSelectedEquipoId(resolved)
        }
      }

      const { checklistData, puntuacion, requiereAccion } = estructurarChecklist()

      const payload: any = {
        checklist: checklistData,
        fechaExtintor,
        puntuacion,
        requiereAccion
      }

      // si tenemos ID explícito lo enviamos, si no, mandamos codigo para que el backend lo resuelva
      if (equipoIdToSend) {
        payload.equipoId = equipoIdToSend
      } else {
        payload.codigoEquipo = equipoChecklist.toUpperCase()
      }

      const response = await fetch('/api/checklist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      const data = await response.json()
      if (data.success) {
        setShowChecklist(false)
        setChecklistRespuestas(Object.fromEntries(checklistActividades.map((_, i) => [i, null])))
        setFechaExtintor('')
        setEquipoChecklist('')
        fetchEquipos(currentPage)
        await Swal.fire({
          title: 'Checklist Guardado',
          text: 'El checklist se guardó exitosamente.',
          icon: 'success',
          timer: 2500,
          showConfirmButton: false
        })
      } else {
        await Swal.fire({
          title: 'Error al Guardar',
          text: data.message || 'Ocurrió un error al guardar el checklist',
          icon: 'error',
          confirmButtonText: 'Aceptar',
          confirmButtonColor: '#EF4444'
        })
      }
    } catch (error) {
      await Swal.fire({
        title: 'Error de Conexión',
        text: 'No se pudo conectar con el servidor. Verifique su conexión e intente nuevamente.',
        icon: 'error',
        confirmButtonText: 'Aceptar',
        confirmButtonColor: '#EF4444'
      })
    } finally {
      setLoading(false)
    }
  }

  // ... el resto del componente (sin cambios en la UI principal) ...
  // (Para brevedad no repito todo de nuevo, conserva lo que tenías abajo tal cual, ya están integradas las modificaciones de checklist)
  return (
    <div className="h-screen bg-gray-100 flex flex-col">
      {/* todo el render igual que antes, incluyendo HeaderBar, modales y tabla */}
      {/* ... */}
    </div>
  )
}
