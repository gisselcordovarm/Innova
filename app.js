// ==========================================================================
// Sistema Integrado TecnoInnova (SIT) - Lógica JavaScript de Conexión
// Estudiante: Br. Cordova Gissel (C.I: 30.576.872) - UTS Guayana
// ==========================================================================

// Credenciales por defecto de Supabase (inyectadas automáticamente para el proyecto)
const DEFAULT_SUPABASE_URL = 'https://yhaqrixocovwqivezykq.supabase.co';
const DEFAULT_SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InloYXFyaXhvY292d3FpdmV6eWtxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI0MTcxMTcsImV4cCI6MjA5Nzk5MzExN30.htTVgZmeCjbfFheavvSA29L3Mvd5YsPDuBLjoNE5w2M';

let supabaseClient = null;
let currentTab = 'clientes';
let allData = {
    clientes: [],
    pedidos: [],
    productos: [],
    tecnicos: [],
    instalaciones: [],
    facturas: [],
    seguimiento_postventa: [],
    detalle_materiales: []
};

// --- Inicialización y Manejo de Credenciales ---

document.addEventListener('DOMContentLoaded', () => {
    initApp();
    setupEventListeners();
});

function initApp() {
    // Intentar recuperar del LocalStorage o usar las credenciales por defecto
    let savedUrl = localStorage.getItem('supabase_url') || DEFAULT_SUPABASE_URL;
    let savedKey = localStorage.getItem('supabase_key') || DEFAULT_SUPABASE_KEY;

    // Intentar recuperar de Parámetros de URL
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('url') && urlParams.has('key')) {
        savedUrl = urlParams.get('url');
        savedKey = urlParams.get('key');
        localStorage.setItem('supabase_url', savedUrl);
        localStorage.setItem('supabase_key', savedKey);
        // Limpiar URL
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    if (savedUrl && savedKey) {
        try {
            // Nota: Usamos el objeto global window.supabase.createClient para evitar el error de variable local no definida.
            supabaseClient = window.supabase.createClient(savedUrl, savedKey);
            showToast('Conectado a Supabase correctamente.', 'success');
            checkSession();
        } catch (error) {
            console.error('Error inicializando Supabase:', error);
            showToast('Error de conexión a Supabase. Verifique las credenciales.', 'error');
            showConfigModal();
        }
    } else {
        showConfigModal();
    }
}

function showConfigModal() {
    document.getElementById('config-overlay').classList.remove('hidden');
}

function hideConfigModal() {
    document.getElementById('config-overlay').classList.add('hidden');
}

// --- Gestión de Sesión / Autenticación ---

async function checkSession() {
    if (!supabaseClient) return;

    // Escuchar cambios de estado de autenticación
    supabaseClient.auth.onAuthStateChange((event, session) => {
        handleAuthState(session);
    });

    // Validar sesión actual al cargar
    const { data: { session }, error } = await supabaseClient.auth.getSession();
    if (error) {
        console.error('Error de sesión:', error);
    }
    handleAuthState(session);
}

function handleAuthState(session) {
    const authContainer = document.getElementById('auth-container');
    const appContainer = document.getElementById('app-container');

    if (session) {
        authContainer.classList.add('hidden');
        appContainer.classList.remove('hidden');
        document.getElementById('user-display-email').textContent = session.user.email;
        loadAllData();
    } else {
        authContainer.classList.remove('hidden');
        appContainer.classList.add('hidden');
    }
}

function switchAuthTab(tab) {
    const tabLogin = document.getElementById('tab-login');
    const tabSignup = document.getElementById('tab-signup');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const authSubtitle = document.getElementById('auth-subtitle');

    if (tab === 'login') {
        tabLogin.classList.add('active');
        tabSignup.classList.remove('active');
        loginForm.classList.remove('hidden');
        signupForm.classList.add('hidden');
        authSubtitle.textContent = 'Inicie sesión para acceder al panel de administración de la empresa (SIT)';
    } else {
        tabLogin.classList.remove('active');
        tabSignup.classList.add('active');
        loginForm.classList.add('hidden');
        signupForm.classList.remove('hidden');
        authSubtitle.textContent = 'Cree una nueva cuenta de usuario administrador';
    }
}

// --- Carga de Datos desde Supabase ---

async function loadAllData() {
    if (!supabaseClient) return;
    showLoader(true);

    try {
        const [
            resClientes, 
            resPedidos, 
            resProductos, 
            resTecnicos, 
            resInstalaciones, 
            resFacturas, 
            resSeguimiento, 
            resDetalle
        ] = await Promise.all([
            supabaseClient.from('clientes').select('*').order('id_cliente', { ascending: true }),
            supabaseClient.from('pedidos').select('*, clientes(nombre)').order('id_pedido', { ascending: true }),
            supabaseClient.from('productos').select('*').order('id_producto', { ascending: true }),
            supabaseClient.from('tecnicos').select('*').order('id_tecnico', { ascending: true }),
            supabaseClient.from('instalaciones').select('*, pedidos(tipo_servicio, clientes(nombre)), tecnicos(nombre)').order('id_instalacion', { ascending: true }),
            supabaseClient.from('facturas').select('*, pedidos(tipo_servicio, clientes(nombre))').order('id_factura', { ascending: true }),
            supabaseClient.from('seguimiento_postventa').select('*, pedidos(tipo_servicio, clientes(nombre))').order('id_seguimiento', { ascending: true }),
            supabaseClient.from('detalle_materiales').select('*, instalaciones(id_instalacion, pedidos(clientes(nombre))), productos(descripcion)').order('id_instalacion', { ascending: true })
        ]);

        // Manejar errores
        if (resClientes.error) throw resClientes.error;
        if (resPedidos.error) throw resPedidos.error;
        if (resProductos.error) throw resProductos.error;
        if (resTecnicos.error) throw resTecnicos.error;
        if (resInstalaciones.error) throw resInstalaciones.error;
        if (resFacturas.error) throw resFacturas.error;
        if (resSeguimiento.error) throw resSeguimiento.error;
        if (resDetalle.error) throw resDetalle.error;

        allData.clientes = resClientes.data || [];
        allData.pedidos = resPedidos.data || [];
        allData.productos = resProductos.data || [];
        allData.tecnicos = resTecnicos.data || [];
        allData.instalaciones = resInstalaciones.data || [];
        allData.facturas = resFacturas.data || [];
        allData.seguimiento_postventa = resSeguimiento.data || [];
        allData.detalle_materiales = resDetalle.data || [];

        updateMetrics();
        renderCurrentTable();
    } catch (err) {
        console.error('Error cargando datos:', err);
        showToast('Error de conexión a la base de datos de Supabase. Verifique las políticas RLS.', 'error');
    } finally {
        showLoader(false);
    }
}

function updateMetrics() {
    document.getElementById('metric-clientes').textContent = allData.clientes.length;
    document.getElementById('metric-pedidos').textContent = allData.pedidos.length;
    document.getElementById('metric-productos').textContent = allData.productos.length;
    document.getElementById('metric-instalaciones').textContent = allData.instalaciones.length;
}

// --- Renderizado Dinámico de Tablas del SIT ---

function switchDashboardTab(tabName) {
    currentTab = tabName;
    
    // Actualizar menú activo
    document.querySelectorAll('.nav-item').forEach(item => {
        if (item.getAttribute('data-tab') === tabName) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    // Actualizar encabezados
    const titleEl = document.getElementById('current-section-title');
    const descEl = document.getElementById('current-section-desc');
    const addBtnText = document.getElementById('add-btn-text');

    if (tabName === 'clientes') {
        titleEl.textContent = 'Clientes';
        descEl.textContent = 'Módulo maestro de clientes y parámetros de contacto (D2)';
        addBtnText.textContent = 'Nuevo Cliente';
    } else if (tabName === 'pedidos') {
        titleEl.textContent = 'Pedidos';
        descEl.textContent = 'Intención de compra y estatus de aprobación (D1)';
        addBtnText.textContent = 'Nuevo Pedido';
    } else if (tabName === 'productos') {
        titleEl.textContent = 'Inventario y Productos';
        descEl.textContent = 'Control de equipos y precios (D3)';
        addBtnText.textContent = 'Nuevo Producto';
    } else if (tabName === 'tecnicos') {
        titleEl.textContent = 'Técnicos';
        descEl.textContent = 'Gestión de personal operativo de campo y disponibilidad (D4)';
        addBtnText.textContent = 'Nuevo Técnico';
    } else if (tabName === 'instalaciones') {
        titleEl.textContent = 'Instalaciones';
        descEl.textContent = 'Asignación de personal, cronogramas y firmas digitales';
        addBtnText.textContent = 'Nueva Instalación';
    } else if (tabName === 'facturas') {
        titleEl.textContent = 'Facturas';
        descEl.textContent = 'Estados de pago, documentación fiscal y monto total (D5)';
        addBtnText.textContent = 'Nueva Factura';
    } else if (tabName === 'seguimiento_postventa') {
        titleEl.textContent = 'Seguimiento y Calidad';
        descEl.textContent = 'Evaluación de satisfacción, sugerencias y reclamos (D6)';
        addBtnText.textContent = 'Nuevo Seguimiento';
    } else if (tabName === 'detalle_materiales') {
        titleEl.textContent = 'Consumo de Materiales';
        descEl.textContent = 'Relación de equipos asignados a cada instalación';
        addBtnText.textContent = 'Asignar Material';
    }

    renderCurrentTable();
}

function renderCurrentTable() {
    const tableHead = document.getElementById('table-head');
    const tableBody = document.getElementById('table-body');
    const emptyState = document.getElementById('table-empty');
    
    tableHead.innerHTML = '';
    tableBody.innerHTML = '';
    
    const data = allData[currentTab];

    if (!data || data.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    } else {
        emptyState.classList.add('hidden');
    }

    let headers = [];
    let rowsHtml = '';

    if (currentTab === 'clientes') {
        headers = ['ID Cliente', 'Nombre', 'Teléfono', 'Dirección', 'Historial Financiero'];
        data.forEach(item => {
            rowsHtml += `
                <tr>
                    <td><strong>#${item.id_cliente}</strong></td>
                    <td>${escapeHtml(item.nombre)}</td>
                    <td>${escapeHtml(item.telefono || 'N/A')}</td>
                    <td>${escapeHtml(item.direccion || 'N/A')}</td>
                    <td><span class="badge ${getFinancialClass(item.historial_financiero)}">${escapeHtml(item.historial_financiero || 'Pendiente')}</span></td>
                </tr>
            `;
        });
    } else if (currentTab === 'pedidos') {
        headers = ['ID Pedido', 'Cliente', 'Fecha', 'Tipo de Servicio', 'Estatus Aprobado'];
        data.forEach(item => {
            const cliente = item.clientes ? item.clientes.nombre : `Cliente ID ${item.id_cliente}`;
            rowsHtml += `
                <tr>
                    <td><strong>#${item.id_pedido}</strong></td>
                    <td>${escapeHtml(cliente)}</td>
                    <td>${item.fecha}</td>
                    <td>${escapeHtml(item.tipo_servicio)}</td>
                    <td>
                        <span class="badge ${item.flag_aprobado ? 'success' : 'warning'}">
                            ${item.flag_aprobado ? 'Aprobado' : 'Pendiente'}
                        </span>
                    </td>
                </tr>
            `;
        });
    } else if (currentTab === 'productos') {
        headers = ['ID Producto', 'Descripción', 'Stock Disponible', 'Precio'];
        data.forEach(item => {
            rowsHtml += `
                <tr>
                    <td><strong>#${item.id_producto}</strong></td>
                    <td>${escapeHtml(item.descripcion)}</td>
                    <td>${item.stock_disponible} uds</td>
                    <td>$${Number(item.precio).toFixed(2)}</td>
                </tr>
            `;
        });
    } else if (currentTab === 'tecnicos') {
        headers = ['ID Técnico', 'Nombre', 'Especialidad', 'Zona Geográfica'];
        data.forEach(item => {
            rowsHtml += `
                <tr>
                    <td><strong>#${item.id_tecnico}</strong></td>
                    <td>${escapeHtml(item.nombre)}</td>
                    <td>${escapeHtml(item.especialidad)}</td>
                    <td>${escapeHtml(item.zona_geografica)}</td>
                </tr>
            `;
        });
    } else if (currentTab === 'instalaciones') {
        headers = ['ID Instalación', 'Servicio Pedido', 'Técnico Asignado', 'Fecha Programada', 'Reporte Firmado', 'Firma Digital'];
        data.forEach(item => {
            const servicio = item.pedidos ? `${item.pedidos.clientes?.nombre} - ${item.pedidos.tipo_servicio}` : `Pedido #${item.id_pedido}`;
            const tecnico = item.tecnicos ? item.tecnicos.nombre : `Técnico #${item.id_tecnico}`;
            rowsHtml += `
                <tr>
                    <td><strong>#${item.id_instalacion}</strong></td>
                    <td>${escapeHtml(servicio)}</td>
                    <td>${escapeHtml(tecnico)}</td>
                    <td>${item.fecha_programada}</td>
                    <td>
                        <span class="badge ${item.reporte_firmado ? 'success' : 'danger'}">
                            ${item.reporte_firmado ? 'Firmado' : 'Pendiente'}
                        </span>
                    </td>
                    <td><code>${escapeHtml(item.firma_digital || 'N/A')}</code></td>
                </tr>
            `;
        });
    } else if (currentTab === 'facturas') {
        headers = ['ID Factura', 'Servicio Pedido', 'Fecha Emisión', 'Monto Total', 'PDF'];
        data.forEach(item => {
            const servicio = item.pedidos ? `${item.pedidos.clientes?.nombre} - ${item.pedidos.tipo_servicio}` : `Pedido #${item.id_pedido}`;
            rowsHtml += `
                <tr>
                    <td><strong>#${item.id_factura}</strong></td>
                    <td>${escapeHtml(servicio)}</td>
                    <td>${item.fecha_emision}</td>
                    <td><strong>$${Number(item.monto_total).toFixed(2)}</strong></td>
                    <td><a href="#" onclick="event.preventDefault(); alert('Visualizando PDF: ${item.factura_pdf}');"><i class="fa-solid fa-file-pdf"></i> ${escapeHtml(item.factura_pdf)}</a></td>
                </tr>
            `;
        });
    } else if (currentTab === 'seguimiento_postventa') {
        headers = ['ID Seguimiento', 'Servicio Pedido', 'Nivel Satisfacción', 'Sugerencias', 'Reclamos'];
        data.forEach(item => {
            const servicio = item.pedidos ? `${item.pedidos.clientes?.nombre} - ${item.pedidos.tipo_servicio}` : `Pedido #${item.id_pedido}`;
            let estrellas = '⭐'.repeat(item.nivel_satisfaccion || 1);
            rowsHtml += `
                <tr>
                    <td><strong>#${item.id_seguimiento}</strong></td>
                    <td>${escapeHtml(servicio)}</td>
                    <td>${estrellas} (${item.nivel_satisfaccion}/5)</td>
                    <td>${escapeHtml(item.sugerencias || 'N/A')}</td>
                    <td>${escapeHtml(item.reclamos || 'Ninguno')}</td>
                </tr>
            `;
        });
    } else if (currentTab === 'detalle_materiales') {
        headers = ['ID Instalación', 'Cliente / Instalación', 'Material / Producto', 'Cantidad Consumida', 'Ajuste de Stock'];
        data.forEach(item => {
            const cliente = item.instalaciones?.pedidos?.clientes?.nombre || `Instalación #${item.id_instalacion}`;
            const producto = item.productos ? item.productos.descripcion : `Producto #${item.id_producto}`;
            rowsHtml += `
                <tr>
                    <td><strong>#${item.id_instalacion}</strong></td>
                    <td>${escapeHtml(cliente)}</td>
                    <td>${escapeHtml(producto)}</td>
                    <td>${item.consumo_materiales} uds</td>
                    <td><span style="color: #ef4444">${item.ajuste_stock}</span></td>
                </tr>
            `;
        });
    }

    // Render Headers
    const headerRow = document.createElement('tr');
    headers.forEach(h => {
        const th = document.createElement('th');
        th.textContent = h;
        headerRow.appendChild(th);
    });
    tableHead.appendChild(headerRow);

    // Render Rows
    tableBody.innerHTML = rowsHtml;
}

function getFinancialClass(status) {
    if (!status) return 'warning';
    const s = status.toLowerCase();
    if (s.includes('excelente')) return 'success';
    if (s.includes('regular')) return 'warning';
    if (s.includes('malo')) return 'danger';
    return 'info';
}

// --- Modales y Formularios Dinámicos para el SIT ---

function openCrudFormModal() {
    const fieldsContainer = document.getElementById('form-fields-container');
    const modalTitle = document.getElementById('form-modal-title');
    
    fieldsContainer.innerHTML = '';
    modalTitle.textContent = `Agregar a ${currentTab.replace('_', ' ').toUpperCase()}`;

    if (currentTab === 'clientes') {
        fieldsContainer.innerHTML = `
            <div class="form-group">
                <label for="c-nombre">Nombre de la Empresa / Cliente</label>
                <input type="text" id="c-nombre" required placeholder="Ej. Corporación Alfa C.A.">
            </div>
            <div class="form-group">
                <label for="c-telefono">Teléfono de Contacto</label>
                <input type="text" id="c-telefono" required placeholder="Ej. +58-286-9611222">
            </div>
            <div class="form-group">
                <label for="c-direccion">Dirección Fiscal / Oficina</label>
                <textarea id="c-direccion" required placeholder="Ej. Alta Vista, Puerto Ordaz, Edo. Bolívar"></textarea>
            </div>
            <div class="form-group">
                <label for="c-historial">Historial Financiero</label>
                <select id="c-historial" required>
                    <option value="Excelente">Excelente</option>
                    <option value="Regular">Regular</option>
                    <option value="Malo">Malo</option>
                </select>
            </div>
        `;
    } else if (currentTab === 'pedidos') {
        const options = allData.clientes.map(c => `<option value="${c.id_cliente}">${escapeHtml(c.nombre)}</option>`).join('');
        fieldsContainer.innerHTML = `
            <div class="form-group">
                <label for="p-cliente">Cliente</label>
                <select id="p-cliente" required>
                    <option value="" disabled selected>Seleccione el cliente</option>
                    ${options}
                </select>
            </div>
            <div class="form-group">
                <label for="p-servicio">Tipo de Servicio Tecnológico</label>
                <input type="text" id="p-servicio" required placeholder="Ej. Instalación de Redes o Servidores">
            </div>
            <div class="form-group">
                <label for="p-fecha">Fecha del Pedido</label>
                <input type="date" id="p-fecha" required value="${new Date().toISOString().split('T')[0]}">
            </div>
            <div class="form-group">
                <label for="p-aprobado">¿Está Aprobado? (Factibilidad)</label>
                <select id="p-aprobado" required>
                    <option value="false">No Aprobado (Pendiente)</option>
                    <option value="true">Sí, Aprobado</option>
                </select>
            </div>
        `;
    } else if (currentTab === 'productos') {
        fieldsContainer.innerHTML = `
            <div class="form-group">
                <label for="pr-descripcion">Descripción del Material / Equipo</label>
                <input type="text" id="pr-descripcion" required placeholder="Ej. Router Administrable Cisco">
            </div>
            <div class="form-group">
                <label for="pr-stock">Stock Inicial Disponible</label>
                <input type="number" id="pr-stock" required value="10" min="0">
            </div>
            <div class="form-group">
                <label for="pr-precio">Precio Unitario ($)</label>
                <input type="number" step="0.01" id="pr-precio" required placeholder="0.00" min="0">
            </div>
        `;
    } else if (currentTab === 'tecnicos') {
        fieldsContainer.innerHTML = `
            <div class="form-group">
                <label for="t-nombre">Nombre Completo del Técnico</label>
                <input type="text" id="t-nombre" required placeholder="Ej. Juan Pérez">
            </div>
            <div class="form-group">
                <label for="t-especialidad">Especialidad Operativa</label>
                <input type="text" id="t-especialidad" required placeholder="Ej. Fibra Óptica y Redes">
            </div>
            <div class="form-group">
                <label for="t-zona">Zona Geográfica Asignada</label>
                <input type="text" id="t-zona" required placeholder="Ej. Alta Vista, Puerto Ordaz">
            </div>
        `;
    } else if (currentTab === 'instalaciones') {
        const pedidoOptions = allData.pedidos.filter(p => p.flag_aprobado).map(p => `
            <option value="${p.id_pedido}">Pedido #${p.id_pedido} - ${escapeHtml(p.clientes?.nombre)} (${escapeHtml(p.tipo_servicio)})</option>
        `).join('');
        const tecnicoOptions = allData.tecnicos.map(t => `<option value="${t.id_tecnico}">${escapeHtml(t.nombre)} - ${escapeHtml(t.especialidad)}</option>`).join('');
        
        fieldsContainer.innerHTML = `
            <div class="form-group">
                <label for="inst-pedido">Pedido Aprobado</label>
                <select id="inst-pedido" required>
                    <option value="" disabled selected>Seleccione pedido factible</option>
                    ${pedidoOptions}
                </select>
            </div>
            <div class="form-group">
                <label for="inst-tecnico">Técnico Encargado</label>
                <select id="inst-tecnico" required>
                    <option value="" disabled selected>Asigne un técnico de campo</option>
                    ${tecnicoOptions}
                </select>
            </div>
            <div class="form-group">
                <label for="inst-fecha">Fecha de Ejecución Programada</label>
                <input type="date" id="inst-fecha" required value="${new Date().toISOString().split('T')[0]}">
            </div>
            <div class="form-group">
                <label for="inst-firmado">Reporte Firmado por Cliente</label>
                <select id="inst-firmado" onchange="toggleFirmaField(this.value)">
                    <option value="false">Pendiente</option>
                    <option value="true">Sí, Firmado</option>
                </select>
            </div>
            <div class="form-group hidden" id="firma-group">
                <label for="inst-firma">Código de Firma Digital</label>
                <input type="text" id="inst-firma" placeholder="Ej. FIRMA-DIGITAL-ALFA-123">
            </div>
        `;
    } else if (currentTab === 'facturas') {
        const options = allData.pedidos.map(p => `<option value="${p.id_pedido}">Pedido #${p.id_pedido} - ${escapeHtml(p.clientes?.nombre)}</option>`).join('');
        fieldsContainer.innerHTML = `
            <div class="form-group">
                <label for="fact-pedido">Pedido Asociado</label>
                <select id="fact-pedido" required>
                    <option value="" disabled selected>Seleccione el pedido</option>
                    ${options}
                </select>
            </div>
            <div class="form-group">
                <label for="fact-monto">Monto de la Factura ($)</label>
                <input type="number" step="0.01" id="fact-monto" required placeholder="0.00" min="0">
            </div>
            <div class="form-group">
                <label for="fact-pdf">Nombre del Archivo PDF</label>
                <input type="text" id="fact-pdf" required placeholder="Ej. FACT-123-EMPRESA.pdf">
            </div>
        `;
    } else if (currentTab === 'seguimiento_postventa') {
        const options = allData.pedidos.map(p => `<option value="${p.id_pedido}">Pedido #${p.id_pedido} - ${escapeHtml(p.clientes?.nombre)}</option>`).join('');
        fieldsContainer.innerHTML = `
            <div class="form-group">
                <label for="seg-pedido">Pedido / Instalación Evaluada</label>
                <select id="seg-pedido" required>
                    <option value="" disabled selected>Seleccione el pedido</option>
                    ${options}
                </select>
            </div>
            <div class="form-group">
                <label for="seg-satisfaccion">Nivel de Satisfacción (1 al 5)</label>
                <select id="seg-satisfaccion" required>
                    <option value="5">⭐⭐⭐⭐⭐ Excelente (5/5)</option>
                    <option value="4">⭐⭐⭐⭐ Muy Bueno (4/5)</option>
                    <option value="3">⭐⭐⭐ Regular (3/5)</option>
                    <option value="2">⭐⭐ Malo (2/5)</option>
                    <option value="1">⭐ Pésimo (1/5)</option>
                </select>
            </div>
            <div class="form-group">
                <label for="seg-sugerencias">Sugerencias del Cliente</label>
                <textarea id="seg-sugerencias" placeholder="Recomendaciones o comentarios adicionales"></textarea>
            </div>
            <div class="form-group">
                <label for="seg-reclamos">Reclamos Reportados</label>
                <textarea id="seg-reclamos" placeholder="Detalle de inconvenientes o 'Ninguno'"></textarea>
            </div>
        `;
    } else if (currentTab === 'detalle_materiales') {
        const instOptions = allData.instalaciones.map(i => `<option value="${i.id_instalacion}">Instalación #${i.id_instalacion} - Pedido #${i.id_pedido}</option>`).join('');
        const prodOptions = allData.productos.map(p => `<option value="${p.id_producto}">${escapeHtml(p.descripcion)} (Disponibles: ${p.stock_disponible})</option>`).join('');
        
        fieldsContainer.innerHTML = `
            <div class="form-group">
                <label for="det-instalacion">Instalación Destino</label>
                <select id="det-instalacion" required>
                    <option value="" disabled selected>Seleccione la instalación</option>
                    ${instOptions}
                </select>
            </div>
            <div class="form-group">
                <label for="det-producto">Material / Producto Asignado</label>
                <select id="det-producto" required>
                    <option value="" disabled selected>Seleccione el equipo</option>
                    ${prodOptions}
                </select>
            </div>
            <div class="form-group">
                <label for="det-cantidad">Cantidad Consumida</label>
                <input type="number" id="det-cantidad" required value="1" min="1">
            </div>
        `;
    }

    document.getElementById('form-overlay').classList.remove('hidden');
}

function toggleFirmaField(value) {
    const field = document.getElementById('firma-group');
    if (value === 'true') {
        field.classList.remove('hidden');
        document.getElementById('inst-firma').required = true;
    } else {
        field.classList.add('hidden');
        document.getElementById('inst-firma').required = false;
        document.getElementById('inst-firma').value = '';
    }
}

function closeCrudFormModal() {
    document.getElementById('form-overlay').classList.add('hidden');
    document.getElementById('crud-form').reset();
}

// --- Event Listeners y Handlers de Eventos ---

function setupEventListeners() {
    // Configuración Inicial de Supabase
    document.getElementById('config-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const url = document.getElementById('supabase-url').value.trim();
        const key = document.getElementById('supabase-key').value.trim();
        
        localStorage.setItem('supabase_url', url);
        localStorage.setItem('supabase_key', key);
        
        hideConfigModal();
        initApp();
    });

    document.getElementById('open-config-btn').addEventListener('click', (e) => {
        e.preventDefault();
        showConfigModal();
    });

    // Formulario de Login
    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!supabaseClient) return showToast('Supabase no está configurado.', 'error');
        
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;

        showToast('Iniciando sesión en el SIT...', 'info');
        const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });

        if (error) {
            if (error.message.includes('Email not confirmed')) {
                showToast('Error: Correo no confirmado. Desactive "Confirm email" en su panel de Supabase (Authentication > Providers > Email).', 'error');
            } else {
                showToast('Error de autenticación: ' + error.message, 'error');
            }
        } else {
            showToast('¡Bienvenido al Sistema Integrado TecnoInnova!', 'success');
        }
    });

    // Formulario de Registro
    document.getElementById('signup-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!supabaseClient) return showToast('Supabase no está configurado.', 'error');

        const email = document.getElementById('signup-email').value.trim();
        const password = document.getElementById('signup-password').value;

        showToast('Creando usuario administrador...', 'info');
        const { data, error } = await supabaseClient.auth.signUp({ email, password });

        if (error) {
            showToast('Error al registrar: ' + error.message, 'error');
        } else {
            // Si la confirmación de email está activa, el usuario existirá pero no estará confirmado
            if (data?.user && data.user.identities && data.user.identities.length === 0) {
                showToast('Usuario ya existe o requiere confirmación de correo.', 'warning');
            } else {
                showToast('Registro completo. Si no puede ingresar, recuerde desactivar "Confirm email" en Supabase.', 'success');
            }
            switchAuthTab('login');
        }
    });

    // Botón de Salir
    document.getElementById('logout-btn').addEventListener('click', async () => {
        if (!supabaseClient) return;
        await supabaseClient.auth.signOut();
        showToast('Sesión del SIT finalizada.', 'success');
    });

    // Botones de Modal CRUD
    document.getElementById('open-form-btn').addEventListener('click', openCrudFormModal);
    document.getElementById('close-form-btn').addEventListener('click', closeCrudFormModal);
    document.getElementById('cancel-form-btn').addEventListener('click', closeCrudFormModal);
    
    // Refrescar Datos
    document.getElementById('refresh-data-btn').addEventListener('click', loadAllData);

    // Envío del Formulario CRUD Dinámico
    document.getElementById('crud-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!supabaseClient) return;

        showToast('Insertando registro en Supabase...', 'info');
        let insertData = {};

        try {
            if (currentTab === 'clientes') {
                insertData = {
                    nombre: document.getElementById('c-nombre').value.trim(),
                    telefono: document.getElementById('c-telefono').value.trim(),
                    direccion: document.getElementById('c-direccion').value.trim(),
                    historial_financiero: document.getElementById('c-historial').value
                };
            } else if (currentTab === 'pedidos') {
                insertData = {
                    id_cliente: parseInt(document.getElementById('p-cliente').value),
                    tipo_servicio: document.getElementById('p-servicio').value.trim(),
                    fecha: document.getElementById('p-fecha').value,
                    flag_aprobado: document.getElementById('p-aprobado').value === 'true'
                };
            } else if (currentTab === 'productos') {
                insertData = {
                    descripcion: document.getElementById('pr-descripcion').value.trim(),
                    stock_disponible: parseInt(document.getElementById('pr-stock').value),
                    precio: parseFloat(document.getElementById('pr-precio').value)
                };
            } else if (currentTab === 'tecnicos') {
                insertData = {
                    nombre: document.getElementById('t-nombre').value.trim(),
                    especialidad: document.getElementById('t-especialidad').value.trim(),
                    zona_geografica: document.getElementById('t-zona').value.trim()
                };
            } else if (currentTab === 'instalaciones') {
                const firmado = document.getElementById('inst-firmado').value === 'true';
                insertData = {
                    id_pedido: parseInt(document.getElementById('inst-pedido').value),
                    id_tecnico: parseInt(document.getElementById('inst-tecnico').value),
                    fecha_programada: document.getElementById('inst-fecha').value,
                    reporte_firmado: firmado,
                    firma_digital: firmado ? document.getElementById('inst-firma').value.trim() : null
                };
            } else if (currentTab === 'facturas') {
                insertData = {
                    id_pedido: parseInt(document.getElementById('fact-pedido').value),
                    fecha_emision: new Date().toISOString().split('T')[0],
                    monto_total: parseFloat(document.getElementById('fact-monto').value),
                    factura_pdf: document.getElementById('fact-pdf').value.trim()
                };
            } else if (currentTab === 'seguimiento_postventa') {
                insertData = {
                    id_pedido: parseInt(document.getElementById('seg-pedido').value),
                    nivel_satisfaccion: parseInt(document.getElementById('seg-satisfaccion').value),
                    sugerencias: document.getElementById('seg-sugerencias').value.trim() || null,
                    reclamos: document.getElementById('seg-reclamos').value.trim() || 'Ninguno'
                };
            } else if (currentTab === 'detalle_materiales') {
                const qty = parseInt(document.getElementById('det-cantidad').value);
                insertData = {
                    id_instalacion: parseInt(document.getElementById('det-instalacion').value),
                    id_producto: parseInt(document.getElementById('det-producto').value),
                    consumo_materiales: qty,
                    ajuste_stock: -qty
                };
            }

            const { data, error } = await supabaseClient.from(currentTab).insert([insertData]).select();

            if (error) throw error;

            showToast('¡Registro agregado correctamente!', 'success');
            closeCrudFormModal();
            loadAllData();
        } catch (err) {
            console.error('Error al guardar:', err);
            showToast('Error al guardar datos: ' + err.message, 'error');
        }
    });
}

// --- Helpers de UI ---

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let iconClass = 'fa-info-circle';
    if (type === 'success') iconClass = 'fa-check-circle';
    if (type === 'error') iconClass = 'fa-exclamation-circle';

    toast.innerHTML = `
        <i class="fa-solid ${iconClass}"></i>
        <span>${message}</span>
    `;

    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) reverse forwards';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

function showLoader(show) {
    const loader = document.getElementById('table-loader');
    if (show) {
        loader.classList.remove('hidden');
    } else {
        loader.classList.add('hidden');
    }
}

function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return unsafe
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
}