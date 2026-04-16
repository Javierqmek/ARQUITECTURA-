const express = require('express');
const router = express.Router();
const { db } = require('../config/firebase');

// Flujo síncrono: Activar servicio de telecomunicaciones completo
router.post('/activar-servicio', async (req, res) => {
  const log = [];

  try {
    const { clienteId, planId, direccion } = req.body;

    // PASO 1 - Verificar cliente
    log.push('🔍 Paso 1: Verificando cliente...');
    const clienteDoc = await db.collection('clientes').doc(clienteId).get();
    if (!clienteDoc.exists) {
      return res.status(404).json({ error: '❌ Cliente no encontrado', log });
    }
    const cliente = clienteDoc.data();
    log.push(`✅ Cliente encontrado: ${cliente.nombre} ${cliente.apellido}`);

    // PASO 2 - Verificar plan
    log.push('🔍 Paso 2: Verificando plan...');
    const planDoc = await db.collection('planes').doc(planId).get();
    if (!planDoc.exists) {
      return res.status(404).json({ error: '❌ Plan no encontrado', log });
    }
    const plan = planDoc.data();
    log.push(`✅ Plan encontrado: ${plan.nombre}`);

    // PASO 3 - Crear provisión
    log.push('⚙️ Paso 3: Activando provisión técnica...');
    const provision = {
      clienteId,
      planId,
      direccion,
      estado: 'activo',
      fechaActivacion: new Date().toISOString()
    };
    const provisionRef = await db.collection('provisiones').add(provision);
    log.push(`✅ Provisión activada con ID: ${provisionRef.id}`);

    // PASO 4 - Generar factura
    log.push('🧾 Paso 4: Generando factura...');
    const factura = {
      clienteId,
      planId,
      provisionId: provisionRef.id,
      nombreCliente: `${cliente.nombre} ${cliente.apellido}`,
      nombrePlan: plan.nombre,
      monto: plan.precio,
      estado: 'pendiente',
      fechaEmision: new Date().toISOString(),
      fechaVencimiento: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    };
    const facturaRef = await db.collection('facturas').add(factura);
    log.push(`✅ Factura generada con ID: ${facturaRef.id}`);

    // PASO 5 - Enviar notificación
    log.push('📩 Paso 5: Enviando notificación al cliente...');
    const notificacion = {
      clienteId,
      nombreCliente: `${cliente.nombre} ${cliente.apellido}`,
      emailCliente: cliente.email,
      tipo: 'activacion',
      mensaje: `Estimado ${cliente.nombre}, su plan ${plan.nombre} ha sido activado exitosamente. Monto a pagar: S/. ${plan.precio}`,
      estado: 'enviada',
      fechaEnvio: new Date().toISOString()
    };
    const notifRef = await db.collection('notificaciones').add(notificacion);
    log.push(`✅ Notificación enviada con ID: ${notifRef.id}`);

    // RESPUESTA FINAL
    res.json({
      mensaje: '🚀 Servicio activado exitosamente',
      log,
      resumen: {
        cliente: `${cliente.nombre} ${cliente.apellido}`,
        plan: plan.nombre,
        provisionId: provisionRef.id,
        facturaId: facturaRef.id,
        notificacionId: notifRef.id,
        montoFactura: plan.precio
      }
    });

  } catch (error) {
    res.status(500).json({ error: error.message, log });
  }
});

// Cola de trabajos asíncronos (simulada en memoria)
const colaTickets = [];
let procesando = false;

// Función que procesa la cola en segundo plano
async function procesarCola() {
  if (procesando || colaTickets.length === 0) return;
  procesando = true;

  while (colaTickets.length > 0) {
    const trabajo = colaTickets.shift();
    console.log(`⚙️ Procesando ticket asíncrono: ${trabajo.ticketId}`);

    try {
      // Simular tiempo de procesamiento (2 segundos)
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Actualizar estado del ticket a "en proceso"
      await db.collection('tickets').doc(trabajo.ticketId).update({
        estado: 'en_proceso',
        fechaProcesamiento: new Date().toISOString()
      });

      // Agendar visita técnica automáticamente
      await db.collection('agenda_tecnica').add({
        clienteId: trabajo.clienteId,
        ticketId: trabajo.ticketId,
        tecnico: 'Técnico Asignado Automáticamente',
        fechaVisita: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        direccion: trabajo.direccion,
        estado: 'programada',
        fechaCreacion: new Date().toISOString()
      });

      // Notificar al cliente
      await db.collection('notificaciones').add({
        clienteId: trabajo.clienteId,
        tipo: 'soporte',
        mensaje: `Su ticket de soporte ha sido procesado. Un técnico lo visitará mañana.`,
        estado: 'enviada',
        fechaEnvio: new Date().toISOString()
      });

      // Cerrar ticket
      await db.collection('tickets').doc(trabajo.ticketId).update({
        estado: 'resuelto',
        fechaCierre: new Date().toISOString()
      });

      console.log(`✅ Ticket ${trabajo.ticketId} resuelto automáticamente`);

    } catch (error) {
      console.log(`❌ Error procesando ticket: ${error.message}`);
    }
  }

  procesando = false;
}

// Flujo asíncrono: Reportar incidente de soporte
router.post('/reportar-incidente', async (req, res) => {
  try {
    const { clienteId, provisionId, descripcion, direccion } = req.body;

    // Verificar cliente
    const clienteDoc = await db.collection('clientes').doc(clienteId).get();
    if (!clienteDoc.exists) {
      return res.status(404).json({ error: '❌ Cliente no encontrado' });
    }

    // Crear ticket inmediatamente
    const ticket = {
      clienteId,
      provisionId,
      descripcion,
      prioridad: 'alta',
      estado: 'en_cola',
      fechaApertura: new Date().toISOString(),
      fechaCierre: null
    };

    const ticketRef = await db.collection('tickets').add(ticket);

    // Agregar a la cola asíncrona
    colaTickets.push({
      ticketId: ticketRef.id,
      clienteId,
      direccion
    });

    // Procesar en segundo plano (sin esperar)
    procesarCola();

    // Responder inmediatamente sin esperar que se procese
    res.json({
      mensaje: '✅ Incidente recibido y en cola de procesamiento',
      ticketId: ticketRef.id,
      estado: 'en_cola',
      nota: '⏳ El sistema procesará tu solicitud en segundo plano y agendará un técnico automáticamente'
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;