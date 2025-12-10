import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import fondoLogin from '../assets/fondo-login.jpg';

function Login() {
  const navigate = useNavigate(); 
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captcha, setCaptcha] = useState({ num1: 0, num2: 0, respuesta: '' });

  useEffect(() => {
    generarCaptcha();
  }, []);

  const generarCaptcha = () => {
    const n1 = Math.floor(Math.random() * 10);
    const n2 = Math.floor(Math.random() * 10);
    setCaptcha({ num1: n1, num2: n2, respuesta: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); 

    const sumaCorrecta = captcha.num1 + captcha.num2;
    
    if (parseInt(captcha.respuesta) !== sumaCorrecta) {
        Swal.fire({
            title: "Captcha Incorrecto",
            text: `La suma de ${captcha.num1} + ${captcha.num2} no es ${captcha.respuesta}.`,
            icon: "error",
            confirmButtonColor: "#8b5cf6"
        });
        generarCaptcha();
        return;
    }

    try {
      const response = await axios.post('http://localhost:3001/login', {
        email: email,
        password: password
      });

      if (response.data.success) {
        localStorage.setItem('usuario_activo', JSON.stringify(response.data.user)); 

        Swal.fire({
          title: "¡Bienvenido!",
          text: `Hola de nuevo, ${response.data.user.nombre}`,
          icon: "success",
          timer: 2000,
          showConfirmButton: false
        });
        
        setTimeout(() => {
            navigate('/dashboard');
        }, 1500);
      }

    } catch (error) {
      Swal.fire({
        title: "Error de acceso",
        text: error.response?.data?.message || "No se pudo conectar al servidor",
        icon: "error",
        confirmButtonColor: "#ef4444"
      });
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div 
        className="absolute inset-0 z-0"
        style={{
            backgroundImage: `url(${fondoLogin})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-black opacity-50"></div>
      </div>

      <div className="relative z-10 bg-white p-10 rounded-2xl shadow-2xl w-full max-w-md border border-gray-200 mx-4 backdrop-blur-sm bg-opacity-95">
        
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white py-5 px-6 rounded-xl text-center mb-8 shadow-lg">
          <h2 className="text-2xl font-bold tracking-wider">
            🏚️ Multi Bazar
          </h2>
          <p className="text-sm text-purple-100 mt-1">Sistema de Gestión</p>
        </div>

        <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">Iniciar Sesión</h1>
        <p className="text-center text-gray-600 mb-8 text-sm">Accede al sistema de inventario</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Correo Electrónico</label>
            <input 
              type="email" 
              placeholder="ejemplo@empresa.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition bg-gray-50 hover:bg-white"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Contraseña</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition bg-gray-50 hover:bg-white"
              required
            />
          </div>

          <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-5 rounded-xl border border-purple-200 shadow-sm">
            <label className="block text-sm font-bold text-purple-800 mb-3">Verificación de Seguridad</label>
            <div className="flex items-center justify-between gap-4">
                <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white px-5 py-3 rounded-lg font-bold text-xl select-none shadow-md">
                    {captcha.num1} + {captcha.num2} = ?
                </div>
                
                <div className="flex-1">
                  <input 
                      type="number" 
                      className="w-full p-3 border-2 border-purple-300 rounded-lg text-center font-bold text-lg outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                      placeholder="Respuesta"
                      value={captcha.respuesta}
                      onChange={(e) => setCaptcha({...captcha, respuesta: e.target.value})}
                      required
                  />
                </div>
                
                <button 
                    type="button" 
                    onClick={generarCaptcha}
                    className="p-3 bg-purple-100 text-purple-600 hover:bg-purple-200 rounded-lg transition-colors shadow-sm"
                    title="Generar nuevo captcha"
                >
                    <span className="text-xl">🔄</span>
                </button>
            </div>
            <p className="text-xs text-purple-600 mt-3 text-center">
              Resuelve la operación matemática para continuar
            </p>
          </div>

          <div className="flex justify-between items-center text-sm pt-2">
            <a href="#" className="text-purple-600 hover:text-purple-800 font-medium hover:underline">
              ¿Olvidaste tu contraseña?
            </a>
            <Link to="/registro" className="text-purple-700 hover:text-purple-900 font-bold hover:underline flex items-center gap-1">
              <span>📝</span> Crear nueva cuenta
            </Link>
          </div>

          <button 
            type="submit"
            className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-bold py-4 rounded-xl shadow-lg transition duration-300 transform hover:scale-[1.02] active:scale-[0.98] mt-4 flex items-center justify-center gap-2"
          >
            <span className="text-lg">🔐</span>
            <span className="text-lg">Acceder al Sistema</span>
          </button>

          <div className="text-center pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              Al iniciar sesión, aceptas nuestros{' '}
              <a href="#" className="text-purple-600 hover:underline">Términos</a> y{' '}
              <a href="#" className="text-purple-600 hover:underline">Privacidad</a>
            </p>
          </div>
        </form>

        <div className="mt-8 text-center">
          <div className="inline-flex items-center justify-center w-full">
            <hr className="w-64 h-px my-8 bg-gray-300 border-0" />
            <span className="absolute px-3 font-medium text-gray-500 bg-white">¿Necesitas ayuda?</span>
          </div>
          <p className="text-sm text-gray-600 mt-6">
            Contacta al soporte: <span className="text-purple-600 font-semibold">soporte@multibazar.com</span>
          </p>
        </div>
      </div>

      <div className="absolute bottom-4 left-0 right-0 text-center z-10">
        <p className="text-xs text-gray-300">
          © {new Date().getFullYear()} Multi Bazar - Sistema de Inventario v1.0
        </p>
      </div>
    </div>
  );
}

export default Login;