// src/components/DashboardDoctos.jsx

import React, { useState, useEffect } from "react";

import {  Chip, Box,  Paper,  Typography,  Grid,  Card,  CardContent,  Table,  TableBody,  TableCell,  TableContainer,  TableHead,  TableRow,  Snackbar,  Alert} from "@mui/material";
import {  ResponsiveContainer,  BarChart,  Bar,  XAxis,  YAxis,  CartesianGrid,  Tooltip,  PieChart,  Pie,  Cell, Legend} from "recharts";
import AssignmentIcon from "@mui/icons-material/Assignment";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ScheduleIcon from "@mui/icons-material/Schedule";
import WarningIcon from "@mui/icons-material/Warning";

function DashboardDoctos() {

  const [kpis, setKpis] = useState({});
  const [programas, setProgramas] = useState([]);
  const [semaforo, setSemaforo] = useState([]);
  const [procesos, setProcesos] = useState([]);
  const [retrasos, setRetrasos] = useState([]);

  const [snackbar, setSnackbar] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [severity, setSeverity] = useState("success");

  const COLORS = ["#4CAF50", "#FFC107", "#F44336"];

  const mostrarMensaje = (texto, tipo) => {
    setMensaje(texto);
    setSeverity(tipo);
    setSnackbar(true);
  };

  useEffect(() => {
    cargarDashboard();
  }, []);

  const cargarDashboard = async () => {
    try {
//      const resKpis = await fetch("https://seguimiento-be-production-7e17.up.railway.app/dashboard/kpis");
      const resKpis = await fetch("https://seguimiento-be-production-7e17.up.railway.app/dashboard/kpis");
      const resProgramas = await fetch("https://seguimiento-be-production-7e17.up.railway.app/dashboard/programas");
      const resProcesos = await fetch("https://seguimiento-be-production-7e17.up.railway.app/dashboard/procesos");
      const resRetrasos = await fetch("https://seguimiento-be-production-7e17.up.railway.app/dashboard/retrasos");

      const dataKpis = await resKpis.json();
      const dataProgramas = await resProgramas.json();
      const dataProcesos = await resProcesos.json();
      const dataRetrasos = await resRetrasos.json();

      setKpis(dataKpis);
      setProgramas(dataProgramas);
      setProcesos(dataProcesos);
      setRetrasos(dataRetrasos);

      if (dataProgramas.length > 0) {cargarSemaforo(dataProgramas[0].programa);}
    } catch (error) {
      mostrarMensaje("Error al cargar dashboard", "error");
    }
  };
  const cargarSemaforo = async (programa) => {
    try {
      const res = await fetch(`https://seguimiento-be-production-7e17.up.railway.app/dashboard/programa/${programa}`);
      const data = await res.json();
      setSemaforo(data);
    } catch (error) {
      mostrarMensaje("Error al cargar semáforo", "error");
    }
  };
    return (
    <Box sx={{ p: 2 }}>
      <Paper elevation={3} sx={{ p: 3, mb: 2 }}>
        <Typography variant="h3" fontWeight="bold" color="primary">
          DASHBOARD DE SEGUIMIENTO DE DOCUMENTOS
        </Typography>
        <Grid container style={{ justifyContent: 'center' }} spacing={2} sx={{ mt: 1 }}>
          <Grid xs={12} md={3}>
            <Card sx={{background: "linear-gradient(135deg,#1976d2,#42a5f5)",color: "white"}}>
              <CardContent>
                <AssignmentIcon sx={{fontSize: 40, color: "black"}}/>
                <Typography variant="h6" sx={{ color: "white", fontWeight: "bold" }}>
                  Recibidos
                </Typography>
                <Typography variant="h3" color="success.main">
                  {kpis.recibidosHoy || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid xs={12} md={3}>
            <Card sx={{background: "linear-gradient(135deg,#4caf50,#81c784)",color: "white"}}>
              <CardContent>
                <CheckCircleIcon sx={{ fontSize: 40, color: "yellow" }} />
                <Typography variant="h6" sx={{ color: "white", fontWeight: "bold" }}>
                  Procesados
                </Typography>
                <Typography variant="h3" color="success.main">
                  {kpis.procesadosHoy || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid xs={12} md={3}>
            <Card sx={{background: "linear-gradient(135deg,#1976d2,#42a5f5)",color: "white"}}>
              <CardContent>
                <ScheduleIcon sx={{ fontSize: 40, color: "white" }} />
                <Typography variant="h6" sx={{ color: "white", fontWeight: "bold" }}>
                  Pendientes
                </Typography>
                <Typography variant="h3" color="warning.main">
                  {kpis.pendientes || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid xs={12} md={3}>
            <Card sx={{background: "linear-gradient(135deg,#f44336,#ef5350)",color: "white"}}>
              <CardContent>
                <WarningIcon sx={{ fontSize: 40, color: "orange" }} />
                <Typography variant="h6" sx={{ color: "white", fontWeight: "bold" }}>
                  Con Retraso
                </Typography>
                <Typography variant="h3" color="error.main">
                  {kpis.atrasados || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Paper>
         <Grid container spacing={2} sx={{ mb: 2 }}>
         <Grid xs={12} md={8}>
          <Paper elevation={3} sx={{ p: 2, width: "1125px", mx: "auto" }}>
            <Typography variant="h6" fontWeight="bold" color="primary" sx={{ mb: 2 }}>
              DOCUMENTOS ACTIVOS POR PROGRAMA
            </Typography>
            <ResponsiveContainer width="100%" height={500}>
              <BarChart data={programas}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="programa"/>
                <YAxis/>
                <Tooltip />
                <Bar dataKey="cantidad" fill="#1976d2" onClick={(data) => cargarSemaforo(data.programa)}/>
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid xs={12} md={4}>
          <Paper elevation={3} sx={{ p: 2, width: "1125px", mx: "auto" }}>
            <Typography variant="h6" fontWeight="bold" color="primary" sx={{ mb: 2 }}>
              SEMÁFORO DEL PROGRAMA
            </Typography>
            <ResponsiveContainer width="100%" height={500}>
              <PieChart>
                <Pie data={semaforo} dataKey="cantidad" nameKey="semaforo" outerRadius={225} label>
                  {semaforo.map((item, index) => (<Cell key={index} fill={COLORS[index]}/>))}</Pie>
                <Tooltip />
                <Legend layout="vertical" align="right" verticalAlign="middle"/>                
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>
      <Grid container style={{ justifyContent: 'center' }} spacing={2} sx={{ mb: 2 }}>
        <Grid xs={12} md={8}>
          <Paper elevation={3} sx={{ p: 2, width: "1125px", mx: "auto" }}>
            <Typography variant="h6" fontWeight="bold" color="primary" sx={{ mb: 2 }}>
              PENDIENTES POR PROCESO
            </Typography>
            <ResponsiveContainer width="100%" height={500}>
              <BarChart data={procesos} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number"/>
                <YAxis type="category" dataKey="proceso" width={150}/>
                <Tooltip />
                <Bar dataKey="cantidad" fill="#ff9800"/>
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
       </Grid> 
        <Grid xs={12} md={8}>
          <Paper elevation={3} sx={{ p: 2 }}>
            <Typography variant="h6" fontWeight="bold" color="primary" sx={{ mb: 2 }}>
              DOCUMENTOS CON MAYOR RETRASO
            </Typography>
            <TableContainer component={Paper} >
              <Table>
                <TableHead sx={{"& th:first-of-type": { borderTopLeftRadius: "12px" },"& th:last-of-type": { borderTopRightRadius: "12px" },"& th": {borderRight: "1px solid #D3D3D3"},"& th:last-child": {borderRight: "none"}}}>
                  <TableRow sx={{ backgroundColor: "#1976d2" }}>
                    <TableCell sx={{ backgroundColor:"#1976d2", color:"white", fontWeight:"bold" }}>Documento</TableCell>
                    <TableCell sx={{ backgroundColor:"#1976d2", color:"white", fontWeight:"bold" }}>Programa</TableCell>
                    <TableCell sx={{ backgroundColor:"#1976d2", color:"white", fontWeight:"bold" }}>Proceso</TableCell>
                    <TableCell align="center" sx={{ backgroundColor:"#1976d2", color:"white", fontWeight:"bold" }}>Días</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {retrasos.map((row, index) => (
                    <TableRow key={index} hover sx={{"&:nth-of-type(odd)": {backgroundColor: "#f5f5f5"}}}>
                      <TableCell>{row.numero_documento}</TableCell>
                      <TableCell>{row.programa}</TableCell>
                      <TableCell>{row.proceso}</TableCell>
                      <TableCell align="center"><Chip label={row.dias_proceso} color={row.dias_proceso > 15? "error": row.dias_proceso > 7? "warning": "success"}/></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      <Snackbar open={snackbar} autoHideDuration={4000} onClose={() => setSnackbar(false)}>
        <Alert severity={severity} onClose={() => setSnackbar(false)} sx={{ width: "100%" }}>{mensaje}</Alert>
      </Snackbar>
    </Box>
  );
}

export default DashboardDoctos;            