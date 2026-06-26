# Innova - Base de Datos PostgreSQL y Aplicación Web Integrada

Este repositorio contiene la solución completa para la base de datos de la empresa **Innova** integrada con una interfaz web moderna en HTML, CSS y JavaScript conectada a **Supabase**.

## 🚀 Características
- **Base de datos PostgreSQL en la nube**: Esquema relacional optimizado con 4 tablas (`clientes`, `empleados`, `productos`, `ventas`).
- **Autenticación Completa**: Registro e inicio de sesión integrados directamente con Supabase Auth desde la interfaz web.
- **Operaciones CRUD en tiempo real**: Dashboard premium y responsivo que permite listar, agregar y visualizar registros en tiempo real.
- **Población automática**: Script SQL con más de 15 datos de prueba realistas en cada tabla.
- **Modo de Configuración Dinámica**: Se puede configurar la conexión a cualquier instancia de Supabase directamente desde el sitio web ingresando la URL y Anon Key (guardadas de forma segura en `localStorage`).

---

## 📂 Estructura del Proyecto
```
Innova/
├── index.html        # Estructura principal y contenedores del dashboard/formularios
├── style.css         # Estilos premium, variables CSS, animaciones y diseño responsivo
├── app.js            # Lógica de conexión a Supabase, control de autenticación y CRUD
├── database/
│   └── schema.sql    # Script SQL para la creación de tablas e inserción de datos de prueba
└── README.md         # Este archivo de documentación
```


