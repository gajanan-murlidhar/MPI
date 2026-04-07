import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ReferenceLine, ResponsiveContainer,
} from 'recharts';

export default function SpeedChart({ data = [], speedLimit = 60 }) {
  const chartData = data.slice(0, 30).reverse().map((log, i) => ({
    time: new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    speed: Math.round(log.speed),
  }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={chartData} margin={{ top: 8, right: 16, left: -10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis
          dataKey="time"
          tick={{ fontSize: 11, fill: '#888' }}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fontSize: 11, fill: '#888' }}
          tickLine={false}
          axisLine={false}
          domain={[0, 'auto']}
        />
        <Tooltip
          contentStyle={{ fontSize: 13, borderRadius: 8, border: '1px solid #e8e8f0' }}
          formatter={(val) => [`${val} km/h`, 'Speed']}
        />
        <ReferenceLine
          y={speedLimit}
          stroke="#e53935"
          strokeDasharray="5 3"
          label={{ value: `Limit ${speedLimit}`, position: 'insideTopRight', fontSize: 11, fill: '#e53935' }}
        />
        <Line
          type="monotone"
          dataKey="speed"
          stroke="#1565c0"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
