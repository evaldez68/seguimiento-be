// routes/seguimiento_consulta.js

import express from 'express';
import supabase from '../db.js';

const router = express.Router();

// GET de todas las filas
router.get('/', async (req, res) => {
  const { data, error } = await supabase
    .from('vw_movimientos_documentos')
    .select('*');

  if (error) return res.status(400).json({ error });
  res.json(data);
});

// GET por número de documento
router.get('/documento/:numero', async (req, res) => {
  const { numero } = req.params;
  const { data, error } = await supabase
    .from('vw_movimientos_documentos')
    .select('*')
    .eq('numero_documento', numero)
    .order('numero_documento', { ascending: true })
    .order('fecha_proceso', { ascending: true });

  if (error) return res.status(400).json({ error });
  res.json(data);
});

// GET por coordinacion 
router.get('/coordinacion/:coordinacion', async (req, res) => {
  const { coordinacion } = req.params;
  const { data, error } = await supabase
    .from('vw_movimientos_documentos')
    .select('*')
    .eq('departamento_origen', coordinacion)
    .order('numero_documento', { ascending: true })
    .order('fecha_proceso', { ascending: true });

  if (error) return res.status(400).json({ error });
  res.json(data);
});

// GET por correlativo
router.get('/correlativo/:coti', async (req, res) => {
  const { coti } = req.params;
  const { data, error } = await supabase
    .from('vw_movimientos_documentos')
    .select('*')
    .eq('correlativo', coti);

  if (error) return res.status(400).json({ error });
  res.json(data);
});

// GET por programa
router.get('/programa/:programa', async (req, res) => {
  const { programa } = req.params;

  const { data, error } = await supabase
    .from('vw_movimientos_documentos')
    .select('*')
    .eq('programa', programa)
    .order('numero_documento', { ascending: true })
    .order('fecha_proceso', { ascending: true });

  if (error) return res.status(400).json({ error });
  res.json(data);
});

export default router;