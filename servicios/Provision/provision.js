const express = require('express');
const router = express.Router();
const { db } = require('../../config/firebase');

// Activar provisión para un cliente
router.post('/activar', async (req, res) => {
  try {
    const { clienteId, planId, direccion } = req.body;

    // Verificar que el cliente existe
    const clienteDoc = await db.collection('clientes').doc(clienteId).get();
    if (!clienteDoc.exists) {
      return res.status(404).json({ mensaje: '❌ Cliente no encontrado' });
    }

    // Verificar que el plan existe
    const planDoc = await db.collection('planes').doc(planId).get();
    if (!planDoc.exists) {
      return res.status(404).json({ mensaje: '❌ Plan no encontrado' });
    }

    const nuevaProvision = {
      clienteId,
      planId,
      direccion,
      estado: 'activo',
      fechaActivacion: new Date().toISOString()
    };

    const resultado = await db.collection('provisiones').add(nuevaProvision);

    res.json({
      mensaje: '✅ Servicio provisionado exitosamente',
      id: resultado.id,
      provision: nuevaProvision
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Listar todas las provisiones
router.get('/listar', async (req, res) => {
  try {
    const snapshot = await db.collection('provisiones').get();
    const provisiones = [];

    snapshot.forEach(doc => {
      provisiones.push({ id: doc.id, ...doc.data() });
    });

    res.json({ provisiones });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Buscar provision por ID
router.get('/buscar/:id', async (req, res) => {
  try {
    const doc = await db.collection('provisiones').doc(req.params.id).get();

    if (!doc.exists) {
      return res.status(404).json({ mensaje: '❌ Provisión no encontrada' });
    }

    res.json({ id: doc.id, ...doc.data() });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;