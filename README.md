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

---

## 🛠️ Instrucciones de Configuración y Despliegue

### Paso 1: Configurar Supabase (Base de Datos)
1. Inicie sesión en [Supabase](https://supabase.com/).
2. Cree un nuevo proyecto llamado **Innova**.
3. Una vez creado el proyecto, diríjase a la sección **SQL Editor** en el menú lateral izquierdo.
4. Haga clic en **New Query**, copie y pegue el contenido completo de [database/schema.sql](file:///c:/Users/Usuario/Desktop/Innova/database/schema.sql) y haga clic en **Run**.
5. Esto creará las tablas y poblará la base de datos con los 15 registros de prueba correspondientes en cada tabla.

### Paso 2: Desactivar la Confirmación por Correo Electrónico (Requerido)
Para permitir que los usuarios que se registren desde la web puedan iniciar sesión inmediatamente sin verificar su correo electrónico:
1. En su panel de Supabase, vaya a **Authentication** (menú izquierdo).
2. Seleccione **Providers** y expanda la pestaña **Email**.
3. Busque la opción **Confirm email** y desactívela (apáguela).
4. Guarde los cambios haciendo clic en **Save**.

### Paso 3: Configurar el Acceso desde la Web
1. Diríjase a **Project Settings > API** en Supabase.
2. Copie los valores de:
   - **Project URL** (ejemplo: `https://xxxxxxxxxxxxxxxxxxxx.supabase.co`)
   - **Anon public API key** (ejemplo: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`)

### Paso 4: Conectar la Aplicación Web
1. Abra la página web (`index.html`) en su navegador.
2. Si es la primera vez que inicia o no ha configurado las credenciales, aparecerá un modal pidiendo la **SUPABASE_URL** y la **SUPABASE_ANON_KEY**.
3. Ingrese los valores copiados en el paso anterior y presione **Guardar y Conectar**.
4. ¡Listo! Ahora podrá usar el formulario para **Crear Cuenta** (Registrarse), **Iniciar Sesión** y gestionar los datos en tiempo real.

---

## 🌐 Despliegue en la Web (Vercel / Netlify / Render)

### Opción A: Despliegue Directo con GitHub (Recomendado)
1. Suba este proyecto a un nuevo repositorio público o privado en su cuenta de GitHub.
2. Vaya a [Vercel](https://vercel.com/) o [Netlify](https://www.netlify.com/).
3. Inicie sesión utilizando su cuenta de GitHub.
4. Importe el repositorio de **Innova**.
5. Presione **Deploy**. Su sitio web estará publicado con un dominio gratuito en pocos segundos.

### Opción B: Compartir con credenciales autoconfiguradas mediante la URL
Para facilitar las pruebas, puede pasar los parámetros directamente en la barra de direcciones de su dominio publicado de la siguiente forma:
`https://su-proyecto.vercel.app/?url=SU_SUPABASE_URL&key=SU_SUPABASE_ANON_KEY`
Esto guardará automáticamente las credenciales en el navegador del usuario y cargará el portal de inmediato.
