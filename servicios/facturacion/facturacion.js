const express = require('express');
const router = express.Router();
const { db } = require('../../config/firebase');

// Generar una factura
router.post('/generar', async (req, res) => {
  try {
    const { clienteId, planId, provisionId } = req.body;

    // Verificar cliente
    const clienteDoc = await db.collection('clientes').doc(clienteId).get();
    if (!clienteDoc.exists) {
      return res.status(404).json({ mensaje: '❌ Cliente no encontrado' });
    }

    // Verificar plan
    const planDoc = await db.collection('planes').doc(planId).get();
    if (!planDoc.exists) {
      return res.status(404).json({ mensaje: '❌ Plan no encontrado' });
    }

    const cliente = clienteDoc.data();
    const plan = planDoc.data();

    const nuevaFactura = {
      clienteId,
      planId,
      provisionId,
      nombreCliente: `${cliente.nombre} ${cliente.apellido}`,
      nombrePlan: plan.nombre,
      monto: plan.precio,
      estado: 'pendiente',
      fechaEmision: new Date().toISOString(),
      fechaVencimiento: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    };

    const resultado = await db.collection('facturas').add(nuevaFactura);

    res.json({
      mensaje: '✅ Factura generada exitosamente',
      id: resultado.id,
      factura: nuevaFactura
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Listar todas las facturas
router.get('/listar', async (req, res) => {
  try {
    const snapshot = await db.collection('facturas').get();
    const facturas = [];

    snapshot.forEach(doc => {
      facturas.push({ id: doc.id, ...doc.data() });
    });

    res.json({ facturas });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Pagar una factura
router.put('/pagar/:id', async (req, res) => {
  try {
    const facturaRef = db.collection('facturas').doc(req.params.id);
    const facturaDoc = await facturaRef.get();

    if (!facturaDoc.exists) {
      return res.status(404).json({ mensaje: '❌ Factura no encontrada' });
    }

    await facturaRef.update({
      estado: 'pagada',
      fechaPago: new Date().toISOString()
    });

    res.json({ mensaje: '✅ Factura pagada exitosamente' });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;