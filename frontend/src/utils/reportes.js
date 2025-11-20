import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

// Función auxiliar para dibujar un gráfico de pastel
const dibujarGraficoPastel = (doc, x, y, radio, datos, colores) => {
    let anguloInicio = -90; // Comenzar desde arriba (12 en punto)
    
    datos.forEach((dato, index) => {
        const angulo = (dato.porcentaje / 100) * 360;
        const anguloFin = anguloInicio + angulo;
        
        // Convertir ángulos a radianes
        const inicioRad = (anguloInicio * Math.PI) / 180;
        const finRad = (anguloFin * Math.PI) / 180;
        
        // Calcular puntos del segmento
        const numPuntos = Math.max(2, Math.ceil(Math.abs(angulo) / 5)); // Más puntos para ángulos grandes
        const puntos = [];
        
        for (let i = 0; i <= numPuntos; i++) {
            const anguloActual = inicioRad + (finRad - inicioRad) * (i / numPuntos);
            puntos.push({
                x: x + Math.cos(anguloActual) * radio,
                y: y + Math.sin(anguloActual) * radio
            });
        }
        
        // Dibujar segmento como un polígono
        doc.setFillColor(...colores[index % colores.length]);
        doc.setDrawColor(255, 255, 255);
        doc.setLineWidth(0.5);
        
        // Crear el path manualmente
        doc.lines(
            puntos.map((p, i) => [
                i === 0 ? p.x - x : p.x - puntos[i-1].x, 
                i === 0 ? p.y - y : p.y - puntos[i-1].y
            ]),
            x, y, [1, 1], 'FD', true
        );
        
        // Calcular posición para el texto (en el medio del segmento)
        const anguloMedio = (anguloInicio + anguloFin) / 2;
        const anguloMedioRad = (anguloMedio * Math.PI) / 180;
        const distanciaTexto = radio * 0.65;
        const xTexto = x + Math.cos(anguloMedioRad) * distanciaTexto;
        const yTexto = y + Math.sin(anguloMedioRad) * distanciaTexto;
        
        // Dibujar porcentaje si es mayor al 5%
        if (dato.porcentaje >= 5) {
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(9);
            doc.setFont(undefined, 'bold');
            doc.text(`${dato.porcentaje.toFixed(1)}%`, xTexto, yTexto, { align: 'center' });
        }
        
        anguloInicio = anguloFin;
    });
};

// Función para exportar tabla de tesis a PDF
export const exportarTesisAPDF = (tesis, filtros = {}) => {
    const doc = new jsPDF();
    
    // Configurar fuente
    doc.setFontSize(18);
    doc.text('Reporte de Tesis Registradas', 14, 20);
    
    // Agregar fecha de generación
    doc.setFontSize(10);
    doc.text(`Fecha de generación: ${new Date().toLocaleString('es-ES')}`, 14, 28);
    
    // Agregar filtros aplicados si existen
    let yPos = 35;
    if (Object.keys(filtros).length > 0) {
        doc.setFontSize(11);
        doc.text('Filtros aplicados:', 14, yPos);
        yPos += 7;
        doc.setFontSize(9);
        
        if (filtros.carrera_nombre) {
            doc.text(`• Carrera: ${filtros.carrera_nombre}`, 14, yPos);
            yPos += 5;
        }
        if (filtros.codigo_tesis) {
            doc.text(`• Código: ${filtros.codigo_tesis}`, 14, yPos);
            yPos += 5;
        }
        if (filtros.persona) {
            doc.text(`• Persona: ${filtros.persona}`, 14, yPos);
            yPos += 5;
        }
        if (filtros.fecha_desde || filtros.fecha_hasta) {
            doc.text(`• Rango de fechas: ${filtros.fecha_desde || 'N/A'} al ${filtros.fecha_hasta || 'N/A'}`, 14, yPos);
            yPos += 5;
        }
        yPos += 3;
    }
    
    // Preparar datos para la tabla
    const tableData = tesis.map(item => [
        item.id,
        item.codigo_tesis,
        item.carrera_nombre,
        item.carrera_nivel,
        item.persona,
        item.fecha,
        item.tiene_portada ? 'Sí' : 'No',
        item.observaciones || '-'
    ]);
    
    // Generar tabla
    autoTable(doc, {
        startY: yPos,
        head: [['ID', 'Código', 'Carrera', 'Nivel', 'Persona', 'Fecha', 'Portada', 'Obs.']],
        body: tableData,
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: { fillColor: [41, 128, 185], textColor: 255, fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [245, 245, 245] },
        columnStyles: {
            0: { cellWidth: 10 },
            1: { cellWidth: 25 },
            2: { cellWidth: 40 },
            3: { cellWidth: 20 },
            4: { cellWidth: 30 },
            5: { cellWidth: 20 },
            6: { cellWidth: 15 },
            7: { cellWidth: 30 }
        },
        margin: { left: 14, right: 14 }
    });
    
    // Agregar pie de página
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(`Página ${i} de ${pageCount}`, doc.internal.pageSize.width / 2, doc.internal.pageSize.height - 10, { align: 'center' });
    }
    
    // Agregar total de registros
    doc.setFontSize(10);
    doc.text(`Total de registros: ${tesis.length}`, 14, doc.internal.pageSize.height - 15);
    
    // Descargar PDF
    doc.save(`reporte-tesis-${new Date().toISOString().split('T')[0]}.pdf`);
};

// Función para exportar tabla de tesis a Excel
export const exportarTesisAExcel = (tesis, filtros = {}) => {
    // Preparar datos para Excel
    const excelData = tesis.map(item => ({
        'ID': item.id,
        'Código Tesis': item.codigo_tesis,
        'Carrera': item.carrera_nombre,
        'Nivel': item.carrera_nivel,
        'Persona': item.persona,
        'Fecha': item.fecha,
        'Tiene Portada': item.tiene_portada ? 'Sí' : 'No',
        'Observaciones': item.observaciones || '-'
    }));
    
    // Crear hoja de cálculo
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    
    // Ajustar ancho de columnas
    worksheet['!cols'] = [
        { wch: 5 },  // ID
        { wch: 15 }, // Código
        { wch: 35 }, // Carrera
        { wch: 15 }, // Nivel
        { wch: 25 }, // Persona
        { wch: 12 }, // Fecha
        { wch: 12 }, // Portada
        { wch: 30 }  // Observaciones
    ];
    
    // Crear libro de trabajo
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Tesis Registradas');
    
    // Agregar información de filtros si existen
    if (Object.keys(filtros).length > 0) {
        const filtrosData = [];
        filtrosData.push(['FILTROS APLICADOS']);
        if (filtros.carrera_nombre) filtrosData.push(['Carrera', filtros.carrera_nombre]);
        if (filtros.codigo_tesis) filtrosData.push(['Código', filtros.codigo_tesis]);
        if (filtros.persona) filtrosData.push(['Persona', filtros.persona]);
        if (filtros.fecha_desde) filtrosData.push(['Fecha desde', filtros.fecha_desde]);
        if (filtros.fecha_hasta) filtrosData.push(['Fecha hasta', filtros.fecha_hasta]);
        
        const filtrosSheet = XLSX.utils.aoa_to_sheet(filtrosData);
        XLSX.utils.book_append_sheet(workbook, filtrosSheet, 'Filtros');
    }
    
    // Generar archivo Excel
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    
    // Descargar archivo
    saveAs(blob, `reporte-tesis-${new Date().toISOString().split('T')[0]}.xlsx`);
};

// Función para exportar estadísticas a PDF
export const exportarEstadisticasAPDF = (estadisticas) => {
    const doc = new jsPDF();
    
    // Título principal
    doc.setFontSize(20);
    doc.text('Estadísticas Mensuales', 14, 20);
    
    // Período y fecha de generación
    doc.setFontSize(11);
    doc.text(`Período: ${estadisticas.periodo}`, 14, 30);
    doc.text(`Fecha de generación: ${new Date().toLocaleString('es-ES')}`, 14, 37);
    
    // Resumen general
    doc.setFontSize(14);
    doc.setTextColor(41, 128, 185);
    doc.text('Resumen General', 14, 50);
    doc.setTextColor(0, 0, 0);
    
    doc.setFontSize(11);
    doc.text(`Total de tesis registradas: ${estadisticas.total}`, 20, 60);
    doc.text(`Con portada: ${estadisticas.con_portada} (${((estadisticas.con_portada / estadisticas.total) * 100).toFixed(1)}%)`, 20, 67);
    doc.text(`Sin portada: ${estadisticas.sin_portada} (${((estadisticas.sin_portada / estadisticas.total) * 100).toFixed(1)}%)`, 20, 74);
    
    // Gráfico de pastel: Distribución de portadas
    doc.setFontSize(12);
    doc.setTextColor(41, 128, 185);
    doc.text('Distribución de Portadas', 120, 50);
    doc.setTextColor(0, 0, 0);
    
    const datosPortadas = [
        { 
            porcentaje: (estadisticas.con_portada / estadisticas.total) * 100,
            cantidad: estadisticas.con_portada
        },
        { 
            porcentaje: (estadisticas.sin_portada / estadisticas.total) * 100,
            cantidad: estadisticas.sin_portada
        }
    ];
    const coloresPortadas = [[46, 204, 113], [231, 76, 60]]; // Verde y Rojo
    
    dibujarGraficoPastel(doc, 155, 70, 20, datosPortadas, coloresPortadas);
    
    // Leyenda del gráfico de portadas
    doc.setFontSize(9);
    doc.setFillColor(46, 204, 113);
    doc.rect(120, 95, 4, 4, 'F');
    doc.setTextColor(0, 0, 0);
    doc.text(`Con portada: ${estadisticas.con_portada}`, 126, 98);
    
    doc.setFillColor(231, 76, 60);
    doc.rect(120, 102, 4, 4, 'F');
    doc.text(`Sin portada: ${estadisticas.sin_portada}`, 126, 105);
    
    // Estadísticas por persona
    if (Object.keys(estadisticas.por_persona).length > 0) {
        doc.setFontSize(14);
        doc.setTextColor(41, 128, 185);
        doc.text('Estadísticas por Persona', 14, 120);
        doc.setTextColor(0, 0, 0);
        
        const personasData = Object.entries(estadisticas.por_persona)
            .sort((a, b) => b[1] - a[1])
            .map(([persona, cantidad]) => [
                persona,
                cantidad,
                `${((cantidad / estadisticas.total) * 100).toFixed(1)}%`
            ]);
        
        autoTable(doc, {
            startY: 125,
            head: [['Persona', 'Cantidad', 'Porcentaje']],
            body: personasData,
            styles: { fontSize: 10 },
            headStyles: { fillColor: [41, 128, 185] },
            columnStyles: {
                0: { cellWidth: 80 },
                1: { cellWidth: 40, halign: 'center' },
                2: { cellWidth: 40, halign: 'center' }
            }
        });
    }
    
    // Estadísticas por carrera
    if (estadisticas.por_carrera && estadisticas.por_carrera.length > 0) {
        let yPos = doc.lastAutoTable ? doc.lastAutoTable.finalY + 15 : 155;
        
        // Si hay muchas carreras, agregar nueva página
        if (yPos > 200 || estadisticas.por_carrera.length > 8) {
            doc.addPage();
            yPos = 20;
        }
        
        doc.setFontSize(14);
        doc.setTextColor(41, 128, 185);
        doc.text('Estadísticas por Carrera', 14, yPos);
        doc.setTextColor(0, 0, 0);
        
        const carrerasData = estadisticas.por_carrera.map(carrera => [
            carrera.carrera,
            carrera.nivel,
            carrera.total,
            `${((carrera.total / estadisticas.total) * 100).toFixed(1)}%`,
            carrera.con_portada,
            carrera.sin_portada
        ]);
        
        autoTable(doc, {
            startY: yPos + 5,
            head: [['Carrera', 'Nivel', 'Total', '%', 'C/Port.', 'S/Port.']],
            body: carrerasData,
            styles: { fontSize: 9 },
            headStyles: { fillColor: [41, 128, 185] },
            columnStyles: {
                0: { cellWidth: 60 },
                1: { cellWidth: 30 },
                2: { cellWidth: 20, halign: 'center' },
                3: { cellWidth: 20, halign: 'center' },
                4: { cellWidth: 25, halign: 'center' },
                5: { cellWidth: 25, halign: 'center' }
            }
        });
        
        // Gráfico de pastel para las top 5 carreras (debajo de la tabla)
        const top5Carreras = [...estadisticas.por_carrera]
            .sort((a, b) => b.total - a.total)
            .slice(0, 5);
        
        if (top5Carreras.length > 0) {
            let yGrafico = doc.lastAutoTable.finalY + 20;
            
            // Si no hay espacio suficiente, agregar nueva página
            if (yGrafico > 220) {
                doc.addPage();
                yGrafico = 20;
            }
            
            doc.setFontSize(12);
            doc.setTextColor(41, 128, 185);
            doc.text('Top 5 Carreras', 14, yGrafico);
            doc.setTextColor(0, 0, 0);
            
            const datosCarreras = top5Carreras.map(c => ({
                porcentaje: (c.total / estadisticas.total) * 100,
                cantidad: c.total,
                nombre: c.carrera
            }));
            
            const coloresCarreras = [
                [52, 152, 219],  // Azul
                [46, 204, 113],  // Verde
                [155, 89, 182],  // Púrpura
                [241, 196, 15],  // Amarillo
                [230, 126, 34]   // Naranja
            ];
            
            dibujarGraficoPastel(doc, 50, yGrafico + 30, 22, datosCarreras, coloresCarreras);
            
            // Leyenda al lado derecho del gráfico
            doc.setFontSize(8);
            let yLeyenda = yGrafico + 15;
            top5Carreras.forEach((carrera, index) => {
                doc.setFillColor(...coloresCarreras[index]);
                doc.rect(90, yLeyenda - 2, 3, 3, 'F');
                doc.setTextColor(0, 0, 0);
                const textoCorto = carrera.carrera.length > 40 
                    ? carrera.carrera.substring(0, 40) + '...' 
                    : carrera.carrera;
                doc.text(`${textoCorto} (${carrera.total})`, 95, yLeyenda);
                yLeyenda += 6;
            });
        }
    }
    
    // Pie de página
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(`Página ${i} de ${pageCount}`, doc.internal.pageSize.width / 2, doc.internal.pageSize.height - 10, { align: 'center' });
        doc.text('Sistema de Control de Portadas Académicas', 14, doc.internal.pageSize.height - 10);
    }
    
    // Descargar PDF
    doc.save(`estadisticas-${estadisticas.periodo}.pdf`);
};
