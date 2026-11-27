// routes/dashboard.js

import express from 'express';
import supabase from '../db.js';

const router = express.Router();

router.get('/kpis', async (req, res) => {
  try {
    const hoy = new Date().toISOString().split('T')[0];

    const { count: recibidosHoy } = await supabase
      .from('detalle_envios')
      .select('*', { count: 'exact', head: true });

    const { count: procesadosHoy } = await supabase
      .from('seguimiento_documentos')
      .select('*', { count: 'exact', head: true })
      .eq('procesado', true);

    const { count: pendientes } = await supabase
      .from('seguimiento_documentos')
      .select('*', { count: 'exact', head: true })
      .eq('procesado', false);

    const { data: atrasadosData } = await supabase
      .from('vw_movimientos_documentos')
      .select('fecha_proceso,procesado')
      .eq('procesado', false);

    const atrasados = (atrasadosData || []).filter(item => {
      const [d, m, y] = item.fecha_proceso.split('/');
      const fecha = new Date(`${y}-${m}-${d}`);
      const dias = Math.floor((new Date() - fecha) / 86400000);
      return dias > 5;
    }).length;

    res.json({
      recibidosHoy: recibidosHoy || 0,
      procesadosHoy: procesadosHoy || 0,
      pendientes: pendientes || 0,
      atrasados
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/programas', async (req, res) => {
  try {

    const { data, error } = await supabase
      .from('vw_dashboard_programas')
      .select('*')
      .order('cantidad', { ascending: false });

    if (error) throw error;

    res.json(data || []);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/programa/:programa', async (req, res) => {
  try {

    const { programa } = req.params;

    const { data, error } = await supabase
      .from('vw_movimientos_documentos')
      .select('fecha_proceso')
      .eq('programa', programa)
      .eq('procesado', false);

    if (error) throw error;

    let verde = 0;
    let amarillo = 0;
    let rojo = 0;

    (data || []).forEach(item => {
      const [d, m, y] = item.fecha_proceso.split('/');
      const fecha = new Date(`${y}-${m}-${d}`);
      const dias = Math.floor((new Date() - fecha) / 86400000);

      if (dias <= 3) verde++;
      else if (dias <= 5) amarillo++;
      else rojo++;
    });

    res.json([
      { semaforo: '01- Normal', cantidad: verde },
      { semaforo: '02- Advertencia', cantidad: amarillo },
      { semaforo: '03- Urgente', cantidad: rojo }
    ]);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/procesos', async (req, res) => {
  try {

    const { data, error } = await supabase
      .from('vw_movimientos_documentos')
      .select('nombre_proceso')
      .eq('procesado', false);

    if (error) throw error;

    const conteo = {};

    (data || []).forEach(row => {
      conteo[row.nombre_proceso] = (conteo[row.nombre_proceso] || 0) + 1;
    });

    const resultado = Object.keys(conteo)
      .map(proceso => ({
        proceso,
        cantidad: conteo[proceso]
      }))
      .sort((a, b) => b.cantidad - a.cantidad);

    res.json(resultado);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/retrasos', async (req, res) => {
  try {

    const { data, error } = await supabase
      .from('vw_movimientos_documentos')
      .select('numero_documento,programa,nombre_proceso,fecha_proceso')
      .eq('procesado', false);

    if (error) throw error;

    const resultado = (data || [])
      .map(item => {
        const [d, m, y] = item.fecha_proceso.split('/');
        const fecha = new Date(`${y}-${m}-${d}`);
        const dias = Math.floor((new Date() - fecha) / 86400000);

        return {
          numero_documento: item.numero_documento,
          programa: item.programa,
          proceso: item.nombre_proceso,
          dias_proceso: dias
        };
      })
      .sort((a, b) => b.dias_proceso - a.dias_proceso)
      .slice(0, 20);

    res.json(resultado);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;