import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Swal from 'sweetalert2';

function Inventario() {
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [mostrarModal, setMostrarModal] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [usuario, setUsuario] = useState(null);
  const [filtroBajoStock, setFiltroBajoStock] = useState(false);

  // PAGINACIÓN
  const [paginaActual, setPaginaActual] = useState(1);
  const itemsPorPagina = 20; 

  // CATEGORÍAS PARA MULTIBAZAR
  const CATEGORIAS = [
    "Electrodomésticos",
    "Electrónica",
    "Ropa Hombre", 
    "Ropa Mujer",
    "Ropa Niños",
    "Calzado",
    "Material Escolar",
    "Oficina",
    "Hogar",
    "Cocina",
    "Baño",
    "Juguetes",
    "Deportes",
    "Ferretería",
    "Limpieza",
    "Alimentos",
    "Bebidas",
    "Salud y Belleza",
    "Automotriz",
    "Otros"
  ];

  const [formulario, setFormulario] = useState({
    nombre: '',
    categoria: '',
    precio: '',
    stock: '',
    imagen_url: ''
  });

  // Contador de alertas
  const productosBajosStock = productos.filter(p => p.stock < 5 && p.estado === 1).length;

  useEffect(() => {
    cargarProductos();
    const user = JSON.parse(localStorage.getItem('usuario_activo'));
    if (user) setUsuario(user);
  }, []);

  const cargarProductos = async () => {
    try {
      const response = await axios.get('http://localhost:3001/productos');
      // Ordenamos por ID descendente para que los productos NO se muevan al cambiar de estado
      const ordenados = response.data.sort((a, b) => b.id - a.id);
      
      // Procesar productos para asegurar que tengan iconos apropiados
      const productosConIconos = ordenados.map(producto => ({
        ...producto,
        // Si no tiene imagen o es una URL inválida, asignar icono por categoría
        imagen_url: producto.imagen_url && producto.imagen_url.trim() !== '' 
          ? producto.imagen_url 
          : getIconoPorCategoria(producto.categoria, producto.nombre)
      }));
      
      setProductos(productosConIconos);
    } catch (error) {
      console.error(error);
    }
  };

  // Función para obtener icono inteligente basado en categoría y nombre
  const getIconoPorCategoria = (categoria, nombre) => {
    const nombreLower = nombre.toLowerCase();
    
    // Primero, intentar encontrar icono por palabras clave en el nombre
    if (nombreLower.includes('laptop') || nombreLower.includes('computadora')) {
      return 'https://cdn-icons-png.flaticon.com/512/3209/3209265.png';
    }
    if (nombreLower.includes('tv') || nombreLower.includes('televisor')) {
      return 'https://cdn-icons-png.flaticon.com/512/3612/3612569.png';
    }
    if (nombreLower.includes('celular') || nombreLower.includes('teléfono')) {
      return 'https://cdn-icons-png.flaticon.com/512/2583/2583069.png';
    }
    if (nombreLower.includes('refrigerador') || nombreLower.includes('heladera')) {
      return 'https://cdn-icons-png.flaticon.com/512/3097/3097130.png';
    }
    if (nombreLower.includes('lavadora')) {
      return 'https://cdn-icons-png.flaticon.com/512/3097/3097131.png';
    }
    if (nombreLower.includes('camisa') || nombreLower.includes('blusa')) {
      return 'https://cdn-icons-png.flaticon.com/512/3082/3082356.png';
    }
    if (nombreLower.includes('pantalón') || nombreLower.includes('jeans')) {
      return 'https://cdn-icons-png.flaticon.com/512/3082/3082336.png';
    }
    if (nombreLower.includes('zapato') || nombreLower.includes('calzado')) {
      return 'https://cdn-icons-png.flaticon.com/512/3097/3097140.png';
    }
    if (nombreLower.includes('libro') || nombreLower.includes('cuaderno')) {
      return 'https://cdn-icons-png.flaticon.com/512/2917/2917995.png';
    }
    if (nombreLower.includes('lapicero') || nombreLower.includes('bolígrafo')) {
      return 'https://cdn-icons-png.flaticon.com/512/3209/3209269.png';
    }
    
    // Si no hay coincidencia por nombre, usar icono por categoría
    const iconosPorCategoria = {
      'Electrodomésticos': 'https://cdn-icons-png.flaticon.com/512/3658/3658778.png',
      'Electrónica': 'https://cdn-icons-png.flaticon.com/512/3659/3659898.png',
      'Ropa Hombre': 'https://cdn-icons-png.flaticon.com/512/3250/3250610.png',
      'Ropa Mujer': 'https://cdn-icons-png.flaticon.com/512/3250/3250609.png',
      'Ropa Niños': 'https://cdn-icons-png.flaticon.com/512/3250/3250612.png',
      'Calzado': 'https://cdn-icons-png.flaticon.com/512/3097/3097140.png',
      'Material Escolar': 'https://cdn-icons-png.flaticon.com/512/4341/4341169.png',
      'Oficina': 'https://cdn-icons-png.flaticon.com/512/4341/4341134.png',
      'Hogar': 'https://cdn-icons-png.flaticon.com/512/619/619032.png',
      'Cocina': 'https://cdn-icons-png.flaticon.com/512/3194/3194605.png',
      'Baño': 'https://cdn-icons-png.flaticon.com/512/2649/2649367.png',
      'Juguetes': 'https://cdn-icons-png.flaticon.com/512/3082/3082383.png',
      'Deportes': 'https://cdn-icons-png.flaticon.com/512/857/857492.png',
      'Ferretería': 'https://cdn-icons-png.flaticon.com/512/3033/3033790.png',
      'Limpieza': 'https://cdn-icons-png.flaticon.com/512/995/995016.png',
      'Alimentos': 'https://cdn-icons-png.flaticon.com/512/3079/3079165.png',
      'Bebidas': 'https://cdn-icons-png.flaticon.com/512/3050/3050153.png',
      'Salud y Belleza': 'https://cdn-icons-png.flaticon.com/512/2936/2936886.png',
      'Automotriz': 'https://cdn-icons-png.flaticon.com/512/744/744465.png',
      'Otros': 'https://cdn-icons-png.flaticon.com/512/869/869869.png'
    };
    
    return iconosPorCategoria[categoria] || 'https://cdn-icons-png.flaticon.com/512/869/869869.png';
  };

  const handleInputChange = (e) => {
    setFormulario({
        ...formulario,
        [e.target.name]: e.target.value
    });
  };

  const productosFiltrados = productos.filter(prod => {
    const coincideBusqueda = prod.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
                             prod.categoria.toLowerCase().includes(busqueda.toLowerCase());
    const coincideStock = filtroBajoStock ? prod.stock < 5 : true;
    return coincideBusqueda && coincideStock;
  });

  const indiceUltimo = paginaActual * itemsPorPagina;
  const indicePrimero = indiceUltimo - itemsPorPagina;
  const productosPaginados = productosFiltrados.slice(indicePrimero, indiceUltimo);
  const totalPaginas = Math.ceil(productosFiltrados.length / itemsPorPagina);

  const cambiarPagina = (numero) => setPaginaActual(numero);

  // --- REPORTE PDF ---
  const exportarPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Reporte de Inventario - MultiBazar", 14, 20);
    doc.setFontSize(10);
    doc.text(`Generado el: ${new Date().toLocaleString()}`, 14, 28);
    
    const columnas = ["ID", "Producto", "Categoría", "Estado", "Stock", "P. Unitario"];
    const filas = productosFiltrados.map(prod => [
        prod.id, 
        prod.nombre, 
        prod.categoria, 
        prod.estado === 1 ? 'ACTIVO' : 'INACTIVO',
        prod.stock,
        `Bs ${prod.precio}`
    ]);
    autoTable(doc, { startY: 35, head: [columnas], body: filas });
    doc.save("inventario_multibazar.pdf");
  };

  const abrirModalCrear = () => {
    setEditandoId(null);
    setFormulario({ nombre: '', categoria: '', precio: '', stock: '', imagen_url: '' });
    setMostrarModal(true);
  };

  const abrirModalEditar = (producto) => {
    setEditandoId(producto.id);
    setFormulario({ 
        nombre: producto.nombre, 
        categoria: producto.categoria, 
        precio: producto.precio, 
        stock: producto.stock,
        imagen_url: producto.imagen_url || ''
    });
    setMostrarModal(true);
  };

  const guardarProducto = async (e) => {
    e.preventDefault();
    try {
        // Si no se proporciona imagen, generar icono inteligente
        const imagenFinal = formulario.imagen_url && formulario.imagen_url.trim() !== '' 
          ? formulario.imagen_url 
          : getIconoPorCategoria(formulario.categoria, formulario.nombre);
        
        const datosProducto = {
          ...formulario,
          imagen_url: imagenFinal
        };

        if (editandoId) {
            await axios.put(`http://localhost:3001/productos/${editandoId}`, datosProducto);
            Swal.fire({ 
              title: "¡Actualizado!", 
              icon: "success", 
              timer: 1500, 
              showConfirmButton: false,
              didClose: () => {
                // Mostrar preview del icono asignado si no tenía imagen
                if (!formulario.imagen_url || formulario.imagen_url.trim() === '') {
                  Swal.fire({
                    title: 'Icono Asignado',
                    html: `
                      <div class="text-center">
                        <img src="${imagenFinal}" alt="Icono" class="w-20 h-20 mx-auto mb-4">
                        <p class="text-gray-600">Se asignó automáticamente un icono representativo para este producto.</p>
                      </div>
                    `,
                    icon: 'info',
                    timer: 2000,
                    showConfirmButton: false
                  });
                }
              }
            });
        } else {
            await axios.post('http://localhost:3001/productos', datosProducto);
            Swal.fire({ 
              title: "¡Registrado!", 
              icon: "success", 
              timer: 1500, 
              showConfirmButton: false,
              didClose: () => {
                // Mostrar preview del icono asignado
                Swal.fire({
                  title: 'Producto Creado',
                  html: `
                    <div class="text-center">
                      <img src="${imagenFinal}" alt="Icono" class="w-20 h-20 mx-auto mb-4 rounded-full border-4 border-blue-100 p-2">
                      <p class="font-bold text-gray-800">${formulario.nombre}</p>
                      <p class="text-sm text-gray-600">Categoría: ${formulario.categoria}</p>
                      <p class="text-xs text-blue-600 mt-2">✓ Se asignó automáticamente un icono representativo</p>
                    </div>
                  `,
                  showConfirmButton: true,
                  confirmButtonText: 'Continuar',
                  confirmButtonColor: '#3b82f6'
                });
              }
            });
        }
        setMostrarModal(false);
        cargarProductos();
    } catch (error) {
        Swal.fire("Error", "No se pudo guardar", "error");
    }
  };

  // --- BOTÓN 2: ELIMINAR (Lógica de "Papelera") ---
  const confirmarEliminacion = async (id) => {
    const result = await Swal.fire({
      title: '¿Dar de baja?',
      text: "El producto pasará a estado Inactivo.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar'
    });

    if (result.isConfirmed) {
      try {
        await axios.put(`http://localhost:3001/productos/eliminar/${id}`);
        Swal.fire('¡Eliminado!', 'El producto ha sido dado de baja.', 'success');
        cargarProductos();
      } catch (error) {
        Swal.fire('Error', 'No se pudo eliminar', 'error');
      }
    }
  };

  // --- BOTÓN 3: ALTERNAR ESTADO (Switch Rápido) ---
  const alternarEstado = async (producto) => {
    const nuevoEstado = producto.estado === 1 ? 0 : 1;
    
    // Feedback visual rápido (Toast)
    const Toast = Swal.mixin({
      toast: true, position: 'top-end', showConfirmButton: false, timer: 3000, timerProgressBar: true
    });

    try {
        const ruta = nuevoEstado === 0 
            ? `http://localhost:3001/productos/eliminar/${producto.id}`
            : `http://localhost:3001/productos/activar/${producto.id}`;
        
        await axios.put(ruta);
        
        Toast.fire({
          icon: nuevoEstado === 1 ? 'success' : 'info',
          title: nuevoEstado === 1 ? 'Producto Activado ✅' : 'Producto Desactivado ⛔'
        });
        
        cargarProductos(); // Recarga sin mover el producto de lugar
    } catch (error) {
        console.error(error);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 relative">
      <aside className="w-64 bg-blue-700 text-white flex flex-col shadow-2xl hidden md:flex">
        <div className="p-6 text-center border-b border-blue-600">
            <h2 className="text-2xl font-bold tracking-wider">MULTIBAZAR</h2>
            <h3 className="text-sm font-light uppercase tracking-[0.3em]">El Chino</h3>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-2">
            <Link to="/dashboard" className="flex items-center px-4 py-3 text-blue-100 hover:bg-blue-600 hover:text-white rounded-lg transition">📊 Dashboard</Link>
            <div className="flex items-center px-4 py-3 bg-blue-600 text-white rounded-lg shadow-sm font-bold">📦 Inventario</div>
            <Link to="/ventas" className="flex items-center px-4 py-3 text-blue-100 hover:bg-blue-600 hover:text-white rounded-lg transition">🛒 Nueva Venta</Link>
            <Link to="/historial" className="flex items-center px-4 py-3 text-blue-100 hover:bg-blue-600 hover:text-white rounded-lg transition">📜 Historial</Link>
            <Link to="/reportes" className="flex items-center px-4 py-3 text-blue-100 hover:bg-blue-600 hover:text-white rounded-lg transition">📄 Reportes</Link>
        </nav>
      </aside>

      <main className="flex-1 overflow-y-auto p-4 md:p-8 pb-24">
        <header className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
            <h1 className="text-3xl font-bold text-gray-800">Inventario MultiBazar</h1>
            <div className="flex-1 w-full md:max-w-md relative">
                <input 
                    type="text" 
                    placeholder="🔍 Buscar producto o categoría..." 
                    className="w-full pl-4 pr-4 py-2 rounded-full border border-gray-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/50 outline-none shadow-sm"
                    value={busqueda}
                    onChange={(e) => { setBusqueda(e.target.value); setPaginaActual(1); }} 
                />
            </div>
            <div className="flex gap-3 w-full md:w-auto">
                <button onClick={exportarPDF} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg shadow-md transition flex items-center gap-2 font-bold flex-1 md:flex-none justify-center">📄 PDF</button>
                <button onClick={abrirModalCrear} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-md transition flex items-center gap-2 flex-1 md:flex-none justify-center">+ Nuevo Producto</button>
            </div>
        </header>

        {/* FILTRO RÁPIDO */}
        <div className="mb-6 flex flex-wrap gap-2">
          <button 
            onClick={() => setFiltroBajoStock(!filtroBajoStock)}
            className={`px-4 py-2 rounded-lg transition ${filtroBajoStock ? 'bg-red-100 text-red-700 border border-red-300' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >
            ⚠️ Stock Bajo {productosBajosStock > 0 && `(${productosBajosStock})`}
          </button>
          
          {/* CATEGORÍAS RÁPIDAS */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIAS.slice(0, 5).map((cat) => (
              <button 
                key={cat}
                onClick={() => {
                  setBusqueda(cat);
                  setPaginaActual(1);
                }}
                className="px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-sm border border-blue-200 transition"
              >
                {cat}
              </button>
            ))}
            {CATEGORIAS.length > 5 && (
              <select 
                onChange={(e) => {
                  if (e.target.value) {
                    setBusqueda(e.target.value);
                    setPaginaActual(1);
                  }
                }}
                className="px-3 py-1.5 bg-gray-50 text-gray-700 rounded-lg text-sm border border-gray-300 outline-none"
              >
                <option value="">Más categorías...</option>
                {CATEGORIAS.slice(5).map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100 flex flex-col overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                    <tr className="bg-gray-50 text-gray-600 uppercase text-sm leading-normal">
                        <th className="py-3 px-6">Producto</th>
                        <th className="py-3 px-6">Categoría</th>
                        <th className="py-3 px-6 text-center">Estado</th>
                        <th className="py-3 px-6 text-center">Stock</th>
                        <th className="py-3 px-6 text-right">Precio</th>
                        <th className="py-3 px-6 text-center">Acciones</th>
                    </tr>
                </thead>
                <tbody className="text-gray-600 text-sm font-light">
                    {productosPaginados.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="py-12 text-center text-gray-500">
                          <div className="text-5xl mb-4">📦</div>
                          <p className="text-lg font-medium">No se encontraron productos</p>
                          <p className="text-gray-400 mt-2">Intenta con otra búsqueda o crea un nuevo producto</p>
                        </td>
                      </tr>
                    ) : (
                      productosPaginados.map((producto) => (
                        <tr key={producto.id} className={`border-b border-gray-200 transition hover:bg-gray-50 ${producto.estado === 0 ? 'bg-gray-100 opacity-60' : ''}`}>
                            <td className="py-3 px-6 text-left flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-200 bg-gray-100 shadow-sm flex-shrink-0">
                                    <img 
                                      src={producto.imagen_url} 
                                      alt={producto.nombre} 
                                      className="w-full h-full object-cover" 
                                      onError={(e) => { 
                                        e.target.src = getIconoPorCategoria(producto.categoria, producto.nombre); 
                                      }} 
                                      title={producto.imagen_url.includes('cdn-icons') ? "Icono automático de MultiBazar" : "Imagen del producto"}
                                    />
                                </div>
                                <div>
                                  <span className="font-medium text-gray-800 block">{producto.nombre}</span>
                                  {producto.imagen_url.includes('cdn-icons') && (
                                    <span className="text-xs text-blue-500 italic">Icono automático</span>
                                  )}
                                </div>
                            </td>
                            <td className="py-3 px-6 text-left">
                                <span className={`py-1 px-3 rounded-full text-xs font-bold ${getCategoryColor(producto.categoria)}`}>
                                    {producto.categoria}
                                </span>
                            </td>
                            {/* CELDA DE ESTADO VISUAL */}
                            <td className="py-3 px-6 text-center">
                                {producto.estado === 1 ? (
                                    <span className="bg-green-100 text-green-700 py-1 px-3 rounded-full text-xs font-bold border border-green-200">ACTIVO</span>
                                ) : (
                                    <span className="bg-red-100 text-red-700 py-1 px-3 rounded-full text-xs font-bold border border-red-200">INACTIVO</span>
                                )}
                            </td>
                            <td className="py-3 px-6 text-center">
                                <span className={`font-bold ${producto.stock < 5 && producto.estado === 1 ? 'text-red-600 animate-pulse' : 'text-gray-700'}`}>
                                  {producto.stock}
                                  {producto.stock < 5 && producto.estado === 1 && ' ⚠️'}
                                </span>
                            </td>
                            <td className="py-3 px-6 text-right font-medium">Bs {producto.precio}</td>
                            
                            {/* --- 3 BOTONES DE ACCIÓN (ORDENADOS) --- */}
                            <td className="py-3 px-6 text-center">
                                <div className="flex item-center justify-center gap-2">
                                    {/* 1. EDITAR (Izquierda) */}
                                    <button onClick={() => abrirModalEditar(producto)} className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100 flex items-center justify-center transition shadow-sm" title="Editar">
                                        ✏️
                                    </button>
                                    
                                    {/* 2. ELIMINAR (Botón del Medio - Clásico) */}
                                    {/* Solo visible si está activo, para no eliminar lo eliminado */}
                                    {usuario?.rol === 'admin' && (
                                        <button 
                                            onClick={() => confirmarEliminacion(producto.id)} 
                                            className={`w-8 h-8 rounded-full flex items-center justify-center transition shadow-sm ${producto.estado === 0 ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-red-50 text-red-600 hover:bg-red-100'}`}
                                            title="Eliminar"
                                            disabled={producto.estado === 0}
                                        >
                                            🗑️
                                        </button>
                                    )}

                                    {/* 3. ALTERNAR ESTADO (Tercer Botón - Derecha) */}
                                    <button 
                                        onClick={() => alternarEstado(producto)} 
                                        className={`w-8 h-8 rounded-full flex items-center justify-center transition shadow-sm font-bold text-lg
                                            ${producto.estado === 1 
                                                ? 'bg-yellow-50 text-yellow-600 hover:bg-yellow-100' 
                                                : 'bg-green-50 text-green-600 hover:bg-green-100'}`}
                                        title={producto.estado === 1 ? "Desactivar" : "Reactivar"}
                                    >
                                        🔄
                                    </button>
                                </div>
                            </td>
                        </tr>
                      ))
                    )}
                </tbody>
            </table>
            
            {/* Paginación */}
            {productosFiltrados.length > 0 && (
                <div className="flex justify-between items-center px-6 py-4 bg-gray-50 border-t border-gray-200">
                    <span className="text-sm text-gray-500">Mostrando {indicePrimero + 1} - {Math.min(indiceUltimo, productosFiltrados.length)} de {productosFiltrados.length}</span>
                    <div className="flex gap-2">
                        <button onClick={() => cambiarPagina(paginaActual - 1)} disabled={paginaActual === 1} className="px-3 py-1 rounded border bg-white disabled:opacity-50 hover:bg-gray-50">Anterior</button>
                        <span className="px-3 py-1 text-gray-700">Página {paginaActual} de {totalPaginas}</span>
                        <button onClick={() => cambiarPagina(paginaActual + 1)} disabled={paginaActual === totalPaginas} className="px-3 py-1 rounded border bg-white disabled:opacity-50 hover:bg-gray-50">Siguiente</button>
                    </div>
                </div>
            )}
        </div>
      </main>

      {/* MODAL */}
      {mostrarModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm p-4">
            <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md animate-fade-in-up">
                <h2 className="text-2xl font-bold text-blue-700 mb-4">{editandoId ? 'Editar Producto ✏️' : 'Nuevo Producto 📦'}</h2>
                <form onSubmit={guardarProducto} className="space-y-4">
                    <div>
                      <label className="block text-sm text-gray-600">Nombre del Producto</label>
                      <input 
                        type="text" 
                        name="nombre" 
                        value={formulario.nombre} 
                        onChange={handleInputChange} 
                        className="w-full border border-gray-300 p-2 rounded focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none" 
                        placeholder="Ej: Laptop HP, Camisa Hombre, Cuaderno..."
                        required 
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600">Categoría</label>
                      <select 
                        name="categoria" 
                        value={formulario.categoria} 
                        onChange={handleInputChange} 
                        className="w-full border border-gray-300 p-2 rounded focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none bg-white" 
                        required
                      >
                        <option value="">Seleccione una categoría...</option>
                        {CATEGORIAS.map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm text-gray-600">Precio (Bs)</label>
                          <input 
                            type="number" 
                            name="precio" 
                            value={formulario.precio} 
                            onChange={handleInputChange} 
                            className="w-full border border-gray-300 p-2 rounded focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none" 
                            step="0.01"
                            min="0"
                            required 
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-gray-600">Stock</label>
                          <input 
                            type="number" 
                            name="stock" 
                            value={formulario.stock} 
                            onChange={handleInputChange} 
                            className="w-full border border-gray-300 p-2 rounded focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none" 
                            min="0"
                            required 
                          />
                        </div>
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600">URL de Imagen (opcional)</label>
                      <input 
                        type="text" 
                        name="imagen_url" 
                        value={formulario.imagen_url} 
                        onChange={handleInputChange} 
                        className="w-full border border-gray-300 p-2 rounded focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none" 
                        placeholder="https://ejemplo.com/imagen.jpg" 
                      />
                      <div className="mt-2 p-3 bg-blue-50 rounded-lg border border-blue-100">
                        <p className="text-xs text-blue-700 font-medium mb-1">⚠️ Si deja vacío, se asignará automáticamente:</p>
                        <div className="flex items-center gap-2 mt-2">
                          <img 
                            src={getIconoPorCategoria(formulario.categoria, formulario.nombre)} 
                            alt="Icono preview" 
                            className="w-8 h-8 rounded-full border border-blue-200"
                          />
                          <p className="text-xs text-blue-600">
                            {formulario.categoria ? 
                              `Icono de ${formulario.categoria}` : 
                              'Icono genérico de MultiBazar'}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                        <button 
                          type="button" 
                          onClick={() => setMostrarModal(false)} 
                          className="px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition"
                        >
                          Cancelar
                        </button>
                        <button 
                          type="submit" 
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm"
                        >
                          {editandoId ? 'Actualizar Producto' : 'Guardar Producto'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}

      {/* MENÚ MÓVIL */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t p-2 flex justify-around z-50 shadow-inner">
        <Link to="/dashboard" className="flex flex-col items-center text-gray-500 text-xs font-bold"><span className="text-xl">📊</span>Dash</Link>
        <Link to="/ventas" className="flex flex-col items-center text-gray-500 text-xs font-bold"><span className="text-xl">🛒</span>Venta</Link>
        <div className="relative -top-5 bg-blue-600 rounded-full p-3 border-4 border-white shadow-lg"><span className="text-white text-xl">📦</span></div>
        <Link to="/reportes" className="flex flex-col items-center text-gray-500 text-xs font-bold"><span className="text-xl">📄</span>Rep</Link>
        <Link to="/historial" className="flex flex-col items-center text-gray-500 text-xs font-bold"><span className="text-xl">📜</span>Hist</Link>
      </div>
    </div>
  );
}

// Funciones auxiliares para MultiBazar
function getCategoryColor(categoria) {
  const colors = {
    'Electrodomésticos': 'bg-red-100 text-red-700',
    'Electrónica': 'bg-blue-100 text-blue-700',
    'Ropa Hombre': 'bg-green-100 text-green-700',
    'Ropa Mujer': 'bg-pink-100 text-pink-700',
    'Ropa Niños': 'bg-yellow-100 text-yellow-700',
    'Calzado': 'bg-purple-100 text-purple-700',
    'Material Escolar': 'bg-indigo-100 text-indigo-700',
    'Oficina': 'bg-gray-100 text-gray-700',
    'Hogar': 'bg-orange-100 text-orange-700',
    'Cocina': 'bg-teal-100 text-teal-700',
    'Baño': 'bg-cyan-100 text-cyan-700',
    'Juguetes': 'bg-rose-100 text-rose-700',
    'Deportes': 'bg-lime-100 text-lime-700',
    'Ferretería': 'bg-amber-100 text-amber-700',
    'Limpieza': 'bg-emerald-100 text-emerald-700',
    'Alimentos': 'bg-fuchsia-100 text-fuchsia-700',
    'Bebidas': 'bg-sky-100 text-sky-700',
    'Salud y Belleza': 'bg-violet-100 text-violet-700',
    'Automotriz': 'bg-stone-100 text-stone-700',
    'Otros': 'bg-slate-100 text-slate-700'
  };
  return colors[categoria] || 'bg-gray-100 text-gray-700';
}

export default Inventario;