const express = require('express');
const router = express.Router();
const { db } = require('../../config/firebase');

// Crear un plan nuevo
router.post('/crear', async (req, res) => {
  try {
    const { nombre, tipo, precio, velocidad, descripcion } = req.body;

    const nuevoPlan = {
      nombre,
      tipo,
      precio,
      velocidad,
      descripcion,
      estado: 'disponible',
      fechaCreacion: new Date().toISOString()
    };

    const resultado = await db.collection('planes').add(nuevoPlan);

    res.json({
      mensaje: '✅ Plan creado exitosamente',
      id: resultado.id,
      plan: nuevoPlan
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Listar todos los planes
router.get('/listar', async (req, res) => {
  try {
    const snapshot = await db.collection('planes').get();
    const planes = [];

    snapshot.forEach(doc => {
      planes.push({ id: doc.id, ...doc.data() });
    });

    res.json({ planes });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Buscar plan por ID
router.get('/buscar/:id', async (req, res) => {
  try {
    const doc = await db.collection('planes').doc(req.params.id).get();

    if (!doc.exists) {
      return res.status(404).json({ mensaje: '❌ Plan no encontrado' });
    }

    res.json({ id: doc.id, ...doc.data() });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;