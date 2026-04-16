const express = require('express');
const router = express.Router();
const { db } = require('../../config/firebase');

// Abrir un ticket de soporte
router.post('/abrir', async (req, res) => {
  try {
    const { clienteId, provisionId, descripcion, prioridad } = req.body;

    // Verificar que el cliente existe
    const clienteDoc = await db.collection('clientes').doc(clienteId).get();
    if (!clienteDoc.exists) {
      return res.status(404).json({ mensaje: '❌ Cliente no encontrado' });
    }

    const nuevoTicket = {
      clienteId,
      provisionId,
      descripcion,
      prioridad: prioridad || 'media',
      estado: 'abierto',
      fechaApertura: new Date().toISOString(),
      fechaCierre: null
    };

    const resultado = await db.collection('tickets').add(nuevoTicket);

    res.json({
      mensaje: '✅ Ticket abierto exitosamente',
      id: resultado.id,
      ticket: nuevoTicket
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Listar todos los tickets
router.get('/listar', async (req, res) => {
  try {
    const snapshot = await db.collection('tickets').get();
    const tickets = [];

    snapshot.forEach(doc => {
      tickets.push({ id: doc.id, ...doc.data() });
    });

    res.json({ tickets });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Buscar ticket por ID
router.get('/buscar/:id', async (req, res) => {
  try {
    const doc = await db.collection('tickets').doc(req.params.id).get();

    if (!doc.exists) {
      return res.status(404).json({ mensaje: '❌ Ticket no encontrado' });
    }

    res.json({ id: doc.id, ...doc.data() });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cerrar un ticket
router.put('/cerrar/:id', async (req, res) => {
  try {
    const ticketRef = db.collection('tickets').doc(req.params.id);
    const ticketDoc = await ticketRef.get();

    if (!ticketDoc.exists) {
      return res.status(404).json({ mensaje: '❌ Ticket no encontrado' });
    }

    await ticketRef.update({
      estado: 'cerrado',
      fechaCierre: new Date().toISOString()
    });

    res.json({ mensaje: '✅ Ticket cerrado exitosamente' });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;