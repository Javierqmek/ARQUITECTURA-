const express = require('express');
const router = express.Router();

// Base de datos simulada del sistema antiguo (en memoria)
const clientesLegado = [
  { codigoLegado: 'LEG001', nombre: 'María García', dni: '87654321', plan: 'BASICO', estado: 'ACTIVO' },
  { codigoLegado: 'LEG002', nombre: 'Pedro López', dni: '11223344', plan: 'PREMIUM', estado: 'ACTIVO' },
  { codigoLegado: 'LEG003', nombre: 'Ana Torres', dni: '55667788', plan: 'BASICO', estado: 'INACTIVO' }
];

// Consultar cliente en sistema legado por DNI
router.get('/consultar-cliente/:dni', (req, res) => {
  const cliente = clientesLegado.find(c => c.dni === req.params.dni);

  if (!cliente) {
    return res.status(404).json({
      sistema: 'LEGADO v1.0',
      mensaje: 'CLIENTE_NO_ENCONTRADO',
      codigo: '404'
    });
  }

  // Simular formato antiguo de respuesta (como XML convertido a JSON)
  res.json({
    sistema: 'LEGADO v1.0',
    codigo: '200',
    datos: {
      COD_CLIENTE: cliente.codigoLegado,
      NOM_CLIENTE: cliente.nombre,
      NUM_DNI: cliente.dni,
      COD_PLAN: cliente.plan,
      EST_CLIENTE: cliente.estado
    }
  });
});

// Registrar nuevo cliente en sistema legado
router.post('/registrar-cliente', (req, res) => {
  const { nombre, dni, plan } = req.body;

  const existe = clientesLegado.find(c => c.dni === dni);
  if (existe) {
    return res.status(400).json({
      sistema: 'LEGADO v1.0',
      mensaje: 'CLIENTE_YA_EXISTE',
      codigo: '400'
    });
  }

  const nuevoCodigo = `LEG00${clientesLegado.length + 1}`;
  const nuevoCliente = {
    codigoLegado: nuevoCodigo,
    nombre,
    dni,
    plan: plan || 'BASICO',
    estado: 'ACTIVO'
  };

  clientesLegado.push(nuevoCliente);

  res.json({
    sistema: 'LEGADO v1.0',
    codigo: '200',
    mensaje: 'CLIENTE_REGISTRADO_OK',
    datos: {
      COD_CLIENTE: nuevoCliente.codigoLegado,
      NOM_CLIENTE: nuevoCliente.nombre,
      NUM_DNI: nuevoCliente.dni
    }
  });
});

// Sincronizar cliente del sistema nuevo al legado
router.post('/sincronizar', (req, res) => {
  const { nombre, dni, plan } = req.body;

  const existe = clientesLegado.find(c => c.dni === dni);

  if (existe) {
    // Actualizar si ya existe
    existe.plan = plan || existe.plan;
    existe.estado = 'ACTIVO';

    return res.json({
      sistema: 'LEGADO v1.0',
      codigo: '200',
      mensaje: 'CLIENTE_ACTUALIZADO_OK',
      accion: 'ACTUALIZACION',
      datos: { COD_CLIENTE: existe.codigoLegado }
    });
  }

  // Crear si no existe
  const nuevoCodigo = `LEG00${clientesLegado.length + 1}`;
  clientesLegado.push({ codigoLegado: nuevoCodigo, nombre, dni, plan: plan || 'BASICO', estado: 'ACTIVO' });

  res.json({
    sistema: 'LEGADO v1.0',
    codigo: '200',
    mensaje: 'CLIENTE_SINCRONIZADO_OK',
    accion: 'CREACION',
    datos: { COD_CLIENTE: nuevoCodigo }
  });
});

module.exports = router;