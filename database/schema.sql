-- ==========================================================================
-- Sistema Integrado TecnoInnova (SIT) - Base de Datos PostgreSQL
-- Estudiante: Br. Cordova Gissel (C.I: 30.576.872) - UTS Guayana
-- ==========================================================================

-- Limpiar tablas previas para asegurar una creación limpia y evitar conflictos de estructura
DROP TABLE IF EXISTS detalle_materiales CASCADE;
DROP TABLE IF EXISTS seguimiento_postventa CASCADE;
DROP TABLE IF EXISTS facturas CASCADE;
DROP TABLE IF EXISTS instalaciones CASCADE;
DROP TABLE IF EXISTS tecnicos CASCADE;
DROP TABLE IF EXISTS productos CASCADE;
DROP TABLE IF EXISTS pedidos CASCADE;
DROP TABLE IF EXISTS clientes CASCADE;

-- 1. Tabla de Clientes (D2)
CREATE TABLE clientes (
    id_cliente SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    telefono VARCHAR(30),
    direccion TEXT,
    historial_financiero VARCHAR(100)
);

-- 2. Tabla de Pedidos (D1)
CREATE TABLE pedidos (
    id_pedido SERIAL PRIMARY KEY,
    id_cliente INTEGER REFERENCES clientes(id_cliente) ON DELETE CASCADE,
    fecha DATE DEFAULT CURRENT_DATE,
    tipo_servicio VARCHAR(100) NOT NULL,
    flag_aprobado BOOLEAN DEFAULT FALSE
);

-- 3. Tabla de Productos/Inventario (D3)
CREATE TABLE productos (
    id_producto SERIAL PRIMARY KEY,
    descripcion VARCHAR(250) NOT NULL,
    stock_disponible INTEGER NOT NULL CHECK (stock_disponible >= 0),
    precio NUMERIC(12, 2) NOT NULL CHECK (precio >= 0)
);

-- 4. Tabla de Técnicos (D4)
CREATE TABLE tecnicos (
    id_tecnico SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    especialidad VARCHAR(100) NOT NULL,
    zona_geografica VARCHAR(150) NOT NULL
);

-- 5. Tabla de Instalaciones
CREATE TABLE instalaciones (
    id_instalacion SERIAL PRIMARY KEY,
    id_pedido INTEGER REFERENCES pedidos(id_pedido) ON DELETE CASCADE,
    id_tecnico INTEGER REFERENCES tecnicos(id_tecnico) ON DELETE SET NULL,
    fecha_programada DATE NOT NULL,
    reporte_firmado BOOLEAN DEFAULT FALSE,
    firma_digital VARCHAR(250)
);

-- 6. Tabla de Facturas (D5)
CREATE TABLE facturas (
    id_factura SERIAL PRIMARY KEY,
    id_pedido INTEGER REFERENCES pedidos(id_pedido) ON DELETE CASCADE,
    fecha_emision DATE DEFAULT CURRENT_DATE,
    monto_total NUMERIC(12, 2) NOT NULL CHECK (monto_total >= 0),
    factura_pdf VARCHAR(250)
);

-- 7. Tabla de Seguimiento Postventa / Calidad (D6)
CREATE TABLE seguimiento_postventa (
    id_seguimiento SERIAL PRIMARY KEY,
    id_pedido INTEGER REFERENCES pedidos(id_pedido) ON DELETE CASCADE,
    nivel_satisfaccion INTEGER CHECK (nivel_satisfaccion BETWEEN 1 AND 5),
    sugerencias TEXT,
    reclamos TEXT
);

-- 8. Tabla de Detalle Materiales (Intersección entre Instalaciones y Productos)
CREATE TABLE detalle_materiales (
    id_instalacion INTEGER REFERENCES instalaciones(id_instalacion) ON DELETE CASCADE,
    id_producto INTEGER REFERENCES productos(id_producto) ON DELETE CASCADE,
    consumo_materiales INTEGER NOT NULL CHECK (consumo_materiales > 0),
    ajuste_stock INTEGER NOT NULL,
    PRIMARY KEY (id_instalacion, id_producto)
);

-- Habilitar Row Level Security (RLS) para todas las tablas en Supabase
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE productos ENABLE ROW LEVEL SECURITY;
ALTER TABLE tecnicos ENABLE ROW LEVEL SECURITY;
ALTER TABLE instalaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE facturas ENABLE ROW LEVEL SECURITY;
ALTER TABLE seguimiento_postventa ENABLE ROW LEVEL SECURITY;
ALTER TABLE detalle_materiales ENABLE ROW LEVEL SECURITY;

-- Crear políticas libres de lectura/escritura (anon key) para simplificar la integración web
CREATE POLICY "Permitir todo clientes" ON clientes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Permitir todo pedidos" ON pedidos FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Permitir todo productos" ON productos FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Permitir todo tecnicos" ON tecnicos FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Permitir todo instalaciones" ON instalaciones FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Permitir todo facturas" ON facturas FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Permitir todo seguimiento" ON seguimiento_postventa FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Permitir todo detalle" ON detalle_materiales FOR ALL USING (true) WITH CHECK (true);

-- ==========================================================================
-- Insertar datos de prueba (Mínimo 15 registros por tabla)
-- ==========================================================================

-- 1. Insertar Clientes
INSERT INTO clientes (nombre, telefono, direccion, historial_financiero) VALUES
('Corporación Alfa C.A.', '+58-286-9611222', 'Alta Vista, Puerto Ordaz', 'Excelente'),
('Siderúrgica del Orinoco', '+58-286-9601111', 'Zona Industrial Matanzas', 'Regular'),
('Gissel Cordova', '+58-414-8899222', 'San Félix, Edo. Bolívar', 'Excelente'),
('TecnoSistemas Guayana', '+58-286-9524455', 'Unare II, Puerto Ordaz', 'Excelente'),
('Inversiones Caroní', '+58-286-9231188', 'Av. Las Américas, Puerto Ordaz', 'Excelente'),
('Manuel Rodríguez', '+58-424-9556633', 'Villa Asia, Puerto Ordaz', 'Malo'),
('Dra. Elena Fuentes', '+58-412-8563322', 'Los Olivos, Puerto Ordaz', 'Excelente'),
('Constructora Bolívar', '+58-286-9624455', 'Av. Guayana, Puerto Ordaz', 'Regular'),
('Supermercados Santo Tomé', '+58-286-9635588', 'Los Olivos, Puerto Ordaz', 'Excelente'),
('Clínica Chilemex', '+58-286-9503300', 'Av. Las Américas, Puerto Ordaz', 'Excelente'),
('Inversiones Metalúrgicas', '+58-286-9714488', 'Zona Industrial UD-321', 'Malo'),
('Patricia Gómez', '+58-416-8965544', 'Av. Atlántico, Puerto Ordaz', 'Excelente'),
('Suministros Industriales S&S', '+58-286-9223366', 'Zona Industrial Matanzas', 'Regular'),
('Hogar y Confort C.A.', '+58-424-9012233', 'Av. Castillito, Puerto Ordaz', 'Excelente'),
('Carlos Mendoza', '+58-414-9887766', 'El Roble, San Félix', 'Excelente');

-- 2. Insertar Pedidos
INSERT INTO pedidos (id_cliente, fecha, tipo_servicio, flag_aprobado) VALUES
(1, '2026-06-01', 'Instalación de Red e Infraestructura', true),
(2, '2026-06-02', 'Mantenimiento de Servidores', true),
(3, '2026-06-03', 'Instalación de Fibra Óptica', true),
(4, '2026-06-05', 'Instalación Sistema de Seguridad', true),
(5, '2026-06-06', 'Auditoría Tecnológica', false),
(6, '2026-06-07', 'Configuración de Central Telefónica', false),
(7, '2026-06-10', 'Instalación de Fibra Óptica', true),
(8, '2026-06-11', 'Instalación de Red e Infraestructura', true),
(9, '2026-06-12', 'Mantenimiento Preventivo IT', true),
(10, '2026-06-14', 'Configuración Cloud Privada', true),
(11, '2026-06-15', 'Instalación Sistema de Seguridad', false),
(12, '2026-06-16', 'Instalación de Fibra Óptica', true),
(13, '2026-06-18', 'Mantenimiento de Servidores', true),
(14, '2026-06-20', 'Configuración de Central Telefónica', true),
(15, '2026-06-22', 'Instalación Sistema de Seguridad', true);

-- 3. Insertar Productos/Inventario
INSERT INTO productos (descripcion, stock_disponible, precio) VALUES
('Bobina de Cable UTP Cat6 305m', 45, 120.00),
('Router Balanceador WAN TP-Link', 20, 85.50),
('Switch Administrable Cisco 24 Puertos', 15, 340.00),
('Cámara de Seguridad Domo IP 4MP', 80, 45.00),
('Grabador Digital NVR 8 Canales', 18, 110.00),
('Fibra Óptica Monomodo Outdoor (Metro)', 1500, 1.20),
('Conector Fast RJ45 (Bolsa x100)', 35, 15.00),
('Rack de Pared 6U Negro', 12, 75.00),
('Access Point Inalámbrico UniFi', 25, 160.00),
('UPS Respaldo Eléctrico 1500VA', 10, 195.00),
('Transceptor SFP de Fibra Óptica', 50, 25.00),
('Servidor Dell PowerEdge R250', 5, 1450.00),
('Roseta de Red RJ45 Doble', 120, 3.50),
('Kit de Herramientas de Red y Crimpado', 15, 60.00),
('Canaleta Plástica de Superficie 2m', 300, 2.80);

-- 4. Insertar Técnicos
INSERT INTO tecnicos (nombre, especialidad, zona_geografica) VALUES
('Juan Pérez', 'Telecomunicaciones y Fibra Óptica', 'Alta Vista / Unare'),
('Marcos Silva', 'Ciberseguridad y Servidores', 'Puerto Ordaz Este'),
('Ricardo Lugo', 'Sistemas de Seguridad y Cámaras', 'San Félix Norte'),
('Luis Carvajal', 'Redes de Datos Estructuradas', 'Toda Ciudad Guayana'),
('Pedro Méndez', 'Soporte de Equipos y Microinformática', 'San Félix Sur'),
('Alejandro Marcano', 'Telecomunicaciones y Fibra Óptica', 'Alta Vista / Centro'),
('Daniela Rivas', 'Ciberseguridad y Redes Cloud', 'Puerto Ordaz Este'),
('José Salazar', 'Sistemas de Seguridad y Cámaras', 'Unare / Zona Industrial'),
('Héctor Castro', 'Redes de Datos Estructuradas', 'Puerto Ordaz Oeste'),
('Javier Ortiz', 'Soporte y Telefonía IP', 'San Félix Este'),
('Gabriel Guzmán', 'Telecomunicaciones y Fibra Óptica', 'Toda Ciudad Guayana'),
('Miguel Rangel', 'Sistemas de Seguridad y Cámaras', 'Alta Vista / Los Olivos'),
('Sandro Peñalver', 'Redes de Datos Estructuradas', 'Zona Industrial Matanzas'),
('Franklin Guerra', 'Soporte de Equipos y Microinformática', 'San Félix Centro'),
('Leonardo Díaz', 'Soporte y Telefonía IP', 'Puerto Ordaz Oeste');

-- 5. Insertar Instalaciones
INSERT INTO instalaciones (id_pedido, id_tecnico, fecha_programada, reporte_firmado, firma_digital) VALUES
(1, 4, '2026-06-03', true, 'FIRMA-DIGITAL-ALFA-001'),
(2, 2, '2026-06-04', true, 'FIRMA-DIGITAL-SIDOR-002'),
(3, 1, '2026-06-05', true, 'FIRMA-DIGITAL-GISSEL-003'),
(4, 3, '2026-06-08', true, 'FIRMA-DIGITAL-TECNOSIS-004'),
(7, 6, '2026-06-12', true, 'FIRMA-DIGITAL-ELENA-007'),
(8, 9, '2026-06-14', true, 'FIRMA-DIGITAL-CONSTBOL-008'),
(9, 5, '2026-06-15', true, 'FIRMA-DIGITAL-SANTOTOME-009'),
(10, 7, '2026-06-17', true, 'FIRMA-DIGITAL-CHILEXMEX-010'),
(12, 11, '2026-06-19', true, 'FIRMA-DIGITAL-PATRICIA-012'),
(13, 2, '2026-06-20', false, NULL),
(14, 10, '2026-06-22', true, 'FIRMA-DIGITAL-HOGAR-014'),
(15, 8, '2026-06-24', false, NULL),
(1, 13, '2026-06-25', false, NULL),
(3, 1, '2026-06-26', false, NULL),
(8, 4, '2026-06-27', false, NULL);

-- 6. Insertar Facturas
INSERT INTO facturas (id_pedido, fecha_emision, monto_total, factura_pdf) VALUES
(1, '2026-06-03', 1580.00, 'FACT-001-ALFA.pdf'),
(2, '2026-06-04', 850.00, 'FACT-002-SIDOR.pdf'),
(3, '2026-06-05', 450.00, 'FACT-003-CORDOVA.pdf'),
(4, '2026-06-08', 680.00, 'FACT-004-TECNOSIS.pdf'),
(7, '2026-06-12', 320.00, 'FACT-007-FUENTES.pdf'),
(8, '2026-06-14', 1250.00, 'FACT-008-BOLIVAR.pdf'),
(9, '2026-06-15', 180.00, 'FACT-009-SANTOTOME.pdf'),
(10, '2026-06-17', 2450.00, 'FACT-010-CHILEXMEX.pdf'),
(12, '2026-06-19', 390.00, 'FACT-012-GOMEZ.pdf'),
(13, '2026-06-20', 920.00, 'FACT-013-SUMIND.pdf'),
(14, '2026-06-22', 540.00, 'FACT-014-HOGAR.pdf'),
(15, '2026-06-24', 710.00, 'FACT-015-MENDOZA.pdf'),
(1, '2026-06-25', 1500.00, 'FACT-016-ALFA-EXT.pdf'),
(3, '2026-06-26', 220.00, 'FACT-017-CORDOVA-EXT.pdf'),
(8, '2026-06-27', 410.00, 'FACT-018-BOLIVAR-EXT.pdf');

-- 7. Insertar Seguimiento Postventa
INSERT INTO seguimiento_postventa (id_pedido, nivel_satisfaccion, sugerencias, reclamos) VALUES
(1, 5, 'Excelente servicio y puntualidad en la instalación de los racks.', 'Ninguno'),
(2, 4, 'El técnico resolvió los problemas del servidor muy rápido.', 'Tardaron un poco en iniciar'),
(3, 5, 'La velocidad de la fibra óptica es la esperada. Gissel recomienda el servicio.', 'Ninguno'),
(4, 5, 'Las cámaras tienen excelente definición y cobertura.', 'Ninguno'),
(7, 3, 'La conexión de fibra funciona pero el router quedó mal ubicado.', 'Reubicación de router'),
(8, 4, 'Red instalada correctamente.', 'Detalles con canaletas sueltas'),
(9, 5, 'El mantenimiento preventivo fue rápido.', 'Ninguno'),
(10, 5, 'La nube quedó configurada perfectamente.', 'Ninguno'),
(12, 4, 'Buen soporte en la conexión.', 'Demora menor en la cita'),
(13, 2, 'El servidor volvió a fallar en la tarde.', 'Revisión por garantía requerida'),
(14, 5, 'Excelente la central telefónica.', 'Ninguno'),
(15, 3, 'Cámaras configuradas, pero falta capacitar al personal.', 'Personal sin claves de acceso'),
(1, 5, 'Personal muy profesional.', 'Ninguno'),
(3, 4, 'Todo en orden con la fibra.', 'Ninguno'),
(8, 4, 'Muy buen trato.', 'Ninguno');

-- 8. Insertar Detalle Materiales
INSERT INTO detalle_materiales (id_instalacion, id_producto, consumo_materiales, ajuste_stock) VALUES
(1, 1, 2, -2),
(1, 3, 1, -1),
(2, 2, 1, -1),
(3, 6, 250, -250),
(4, 4, 6, -6),
(4, 5, 1, -1),
(5, 6, 120, -120),
(6, 1, 1, -1),
(6, 7, 1, -1),
(7, 13, 4, -4),
(8, 9, 2, -2),
(9, 6, 180, -180),
(10, 12, 1, -1),
(11, 4, 8, -8),
(12, 1, 3, -3);
