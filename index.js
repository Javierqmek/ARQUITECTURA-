const express = require('express');
const cors = require('cors');
require('dotenv').config();

require('./config/firebase');

const app = express();
app.use(cors());
app.use(express.json());

// Servicios
const clienteRoutes = require('./servicios/cliente/cliente');
app.use('/api/cliente', clienteRoutes);

//Planes
const planesRoutes = require('./servicios/planes/planes');
app.use('/api/planes', planesRoutes);

//Provision
const provisionRoutes = require('./servicios/provision/provision');
app.use('/api/provision', provisionRoutes);

//Facturacion
const facturacionRoutes = require('./servicios/facturacion/facturacion');
app.use('/api/facturacion', facturacionRoutes);

//Ticketing
const ticketingRoutes = require('./servicios/ticketing/ticketing');
app.use('/api/ticketing', ticketingRoutes);

//Agenda-tecnica
const agendaRoutes = require('./servicios/agenda-tecnica/agendaTecnica');
app.use('/api/agenda', agendaRoutes);

//Notificaciones
const notificacionesRoutes = require('./servicios/notificaciones/notificaciones');
app.use('/api/notificaciones', notificacionesRoutes);

//Orquestador
const orquestadorRoutes = require('./orquestador/orquestador');
app.use('/api/orquestador', orquestadorRoutes);

//Legado
const legadoRoutes = require('./legado-simulado/legado');
app.use('/api/legado', legadoRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ mensaje: '🚀 Sistema SOA Telecomunicaciones funcionando!' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});