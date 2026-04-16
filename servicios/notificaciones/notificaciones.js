const express = require('express');
const router = express.Router();
const { db } = require('../../config/firebase');

// Enviar una notificación
router.post('/enviar', async (req, res) => {
  try {
    const { clienteId, tipo, mensaje } = req.body;

    // Verificar que el cliente existe
    const clienteDoc = await db.collection('clientes').doc(clienteId).get();
    if (!clienteDoc.exists) {
      return res.status(404).json({ mensaje: '❌ Cliente no encontrado' });
    }

    const cliente = clienteDoc.data();

    const nuevaNotificacion = {
      clienteId,
      nombreCliente: `${cliente.nombre} ${cliente.apellido}`,
      emailCliente: cliente.email,
      tipo,
      mensaje,
      estado: 'enviada',
      fechaEnvio: new Date().toISOString()
    };

    const resultado = await db.collection('notificaciones').add(nuevaNotificacion);

    res.json({
      mensaje: '✅ Notificación enviada exitosamente',
      id: resultado.id,
      notificacion: nuevaNotificacion
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Listar todas las notificaciones
router.get('/listar', async (req, res) => {
  try {
    const snapshot = await db.collection('notificaciones').get();
    const notificaciones = [];

    snapshot.forEach(doc => {
      notificaciones.push({ id: doc.id, ...doc.data() });
    });

    res.json({ notificaciones });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Listar notificaciones de un cliente
router.get('/cliente/:clienteId', async (req, res) => {
  try {
    const snapshot = await db.collection('notificaciones')
      .where('clienteId', '==', req.params.clienteId)
      .get();

    const notificaciones = [];
    snapshot.forEach(doc => {
      notificaciones.push({ id: doc.id, ...doc.data() });
    });

    res.json({ notificaciones });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;