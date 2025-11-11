import React, { useState, useEffect } from 'react';
import { getTraces } from '../services/api';
import { Trace } from '../types';
import { DownloadIcon } from '../components/icons/Icons';
import { exportToCsv } from '../utils/csv';

interface TracesPageProps {
    userFilter?: string;
}

const TracesPage: React.FC<TracesPageProps> = ({ userFilter }) => {
    const [traces, setTraces] = useState<Trace[]>([]);

    useEffect(() => {
        const fetchTraces = async () => {
            let data = await getTraces();
            if (userFilter) {
                data = data.filter(trace => trace.usuario === userFilter);
            }
            data.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
            setTraces(data);
        };

        fetchTraces();
    }, [userFilter]);
    
    const handleExport = () => {
        const headers = ['ID Traza', 'Usuario', 'Acción Realizada', 'Fecha y Hora'];

        const data = traces.map(trace => {
            const date = new Date(trace.fecha);
            // Consistent, machine-readable date format
            const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
            
            return [
                trace.id,
                trace.usuario,
                trace.accion,
                formattedDate
            ];
        });

        exportToCsv({
            filename: 'trazas_de_actividad.csv',
            headers,
            data
        });
    };


    return (
        <div>
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200">Trazas de Actividad</h1>
                <button
                    onClick={handleExport}
                    className="flex items-center px-4 py-2 text-sm font-medium text-white rounded-md bg-primary-600 hover:bg-primary-700"
                >
                    <DownloadIcon className="w-5 h-5 mr-2" />
                    Exportar
                </button>
            </div>
            <div className="mt-6 overflow-x-auto rounded-lg card-bg">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50/80 dark:bg-gray-700/80">
                        <tr>
                            <th scope="col" className="px-6 py-3">Usuario</th>
                            <th scope="col" className="px-6 py-3">Acción</th>
                            <th scope="col" className="px-6 py-3">Fecha</th>
                        </tr>
                    </thead>
                    <tbody>
                        {traces.map(trace => (
                            <tr key={trace.id} className="border-b bg-transparent dark:border-gray-700">
                                <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">{trace.usuario}</td>
                                <td className="px-6 py-4">{trace.accion}</td>
                                <td className="px-6 py-4">{new Date(trace.fecha).toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default TracesPage;