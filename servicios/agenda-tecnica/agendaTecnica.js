const express = require('express');
const router = express.Router();
const { db } = require('../../config/firebase');

// Agendar una visita técnica
router.post('/agendar', async (req, res) => {
  try {
    const { clienteId, ticketId, tecnico, fechaVisita, direccion } = req.body;

    // Verificar que el cliente existe
    const clienteDoc = await db.collection('clientes').doc(clienteId).get();
    if (!clienteDoc.exists) {
      return res.status(404).json({ mensaje: '❌ Cliente no encontrado' });
    }

    // Verificar que el ticket existe
    const ticketDoc = await db.collection('tickets').doc(ticketId).get();
    if (!ticketDoc.exists) {
      return res.status(404).json({ mensaje: '❌ Ticket no encontrado' });
    }

    const nuevaVisita = {
      clienteId,
      ticketId,
      tecnico,
      fechaVisita,
      direccion,
      estado: 'programada',
      fechaCreacion: new Date().toISOString()
    };

    const resultado = await db.collection('agenda_tecnica').add(nuevaVisita);

    res.json({
      mensaje: '✅ Visita técnica agendada exitosamente',
      id: resultado.id,
      visita: nuevaVisita
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Listar todas las visitas
router.get('/listar', async (req, res) => {
  try {
    const snapshot = await db.collection('agenda_tecnica').get();
    const visitas = [];

    snapshot.forEach(doc => {
      visitas.push({ id: doc.id, ...doc.data() });
    });

    res.json({ visitas });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Buscar visita por ID
router.get('/buscar/:id', async (req, res) => {
  try {
    const doc = await db.collection('agenda_tecnica').doc(req.params.id).get();

    if (!doc.exists) {
      return res.status(404).json({ mensaje: '❌ Visita no encontrada' });
    }

    res.json({ id: doc.id, ...doc.data() });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Completar una visita técnica
router.put('/completar/:id', async (req, res) => {
  try {
    const visitaRef = db.collection('agenda_tecnica').doc(req.params.id);
    const visitaDoc = await visitaRef.get();

    if (!visitaDoc.exists) {
      return res.status(404).json({ mensaje: '❌ Visita no encontrada' });
    }

    await visitaRef.update({
      estado: 'completada',
      fechaCompletado: new Date().toISOString()
    });

    res.json({ mensaje: '✅ Visita técnica completada exitosamente' });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;