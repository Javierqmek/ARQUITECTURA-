const express = require('express');
const router = express.Router();
const { db } = require('../../config/firebase');

// Registrar un cliente nuevo
router.post('/registrar', async (req, res) => {
  try {
    const { nombre, apellido, dni, email, telefono } = req.body;

    const nuevoCliente = {
      nombre,
      apellido,
      dni,
      email,
      telefono,
      estado: 'activo',
      fechaRegistro: new Date().toISOString()
    };

    const resultado = await db.collection('clientes').add(nuevoCliente);

    res.json({
      mensaje: '✅ Cliente registrado exitosamente',
      id: resultado.id,
      cliente: nuevoCliente
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener todos los clientes
router.get('/listar', async (req, res) => {
  try {
    const snapshot = await db.collection('clientes').get();
    const clientes = [];

    snapshot.forEach(doc => {
      clientes.push({ id: doc.id, ...doc.data() });
    });

    res.json({ clientes });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener un cliente por ID
router.get('/buscar/:id', async (req, res) => {
  try {
    const doc = await db.collection('clientes').doc(req.params.id).get();

    if (!doc.exists) {
      return res.status(404).json({ mensaje: '❌ Cliente no encontrado' });
    }

    res.json({ id: doc.id, ...doc.data() });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;