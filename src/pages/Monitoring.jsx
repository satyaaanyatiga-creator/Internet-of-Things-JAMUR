import { useState } from 'react'
import { motion } from 'framer-motion'
import { Thermometer, Droplets, RefreshCw } from 'lucide-react'
import TemperatureCard from '../components/TemperatureCard.jsx'
import HumidityCard from '../components/HumidityCard.jsx'
import SensorChart from '../components/SensorChart.jsx'
import { useSensorData } from '../hooks/useSensorData.js'
import { filterHistory, toChartData, TIME_RANGES, formatTemp, formatHumidity } from '../utils/formatData.js'
import { getConditionMeta } from '../utils/sensorStatus.js'

const RANGES = [
  { key: 'REALTIME', label: 'Real-time' },
  { key: 'HOUR_1',   label: '1 Jam'    },
  { key: 'HOUR_6',   label: '6 Jam'    },
  { key: 'HOUR_24',  label: '24 Jam'   },
]

function SensorRow({ label, value, unit, condition, index }) {
  const meta = getConditionMeta(condition)
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06 }}
      className="flex items-center justify-between py-3 px-4 rounded-2xl bg-cream-100 hover:bg-cream-200 transition-colors"
    >
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 rounded-xl bg-cream-300 flex items-center justify-center text-xs font-bold text-forest-500">
          S{index + 1}
        </div>
        <span className="text-sm font-semibold text-forest-500">{label}</span>
      </div>
      <div className="flex items-center gap-3">
        <span className={`badge ${meta.badge}`}>{meta.label}</span>
        <span className="text-base font-bold font-poppins text-forest-500 tabular-nums w-20 text-right">
          {value != null && !isNaN(value) ? `${parseFloat(value).toFixed(1)}${unit}` : '—'}
        </span>
      </div>
    </motion.div>
  )
}

export default function Monitoring() {
  const [rangeKey, setRangeKey] = useState('REALTIME')
  const {
    suhu, kelembapan,
    suhu1, suhu2, suhu3,
    kelembapan1, kelembapan2, kelembapan3,
    tempCondition, humidCondition,
    s1Cond, s2Cond, s3Cond,
    h1Cond, h2Cond, h3Cond,
    sensorHistory,
  } = useSensorData()

  const filtered = filterHistory(sensorHistory, TIME_RANGES[rangeKey].ms)
  const tempChartData = toChartData(filtered, ['suhu', 'suhu1', 'suhu2', 'suhu3'])
  const humChartData  = toChartData(filtered, ['kelembapan', 'kelembapan1', 'kelembapan2', 'kelembapan3'])

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-poppins text-white">Monitoring Sensor</h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">Data suhu & kelembapan real-time dari 3 sensor</p>
        </div>
        {/* Range filter */}
        <div className="flex gap-1 bg-cream-200 p-1 rounded-2xl">
          {RANGES.map(r => (
            <button
              key={r.key}
              onClick={() => setRangeKey(r.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200
                ${rangeKey === r.key
                  ? 'bg-white text-forest-500 shadow-soft'
                  : 'text-sage-400 hover:text-forest-500'
                }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Average cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TemperatureCard value={suhu} condition={tempCondition} label="Suhu Rata-rata" />
        <HumidityCard    value={kelembapan} condition={humidCondition} label="Kelembapan Rata-rata" />
      </div>

      {/* Individual sensors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Temperature sensors */}
        <motion.div initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} className="card">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-xl bg-orange-50 flex items-center justify-center">
              <Thermometer size={16} className="text-orange-500" />
            </div>
            <h2 className="section-title">Sensor Suhu</h2>
          </div>
          <div className="space-y-2">
            <SensorRow label="Suhu Sensor 1" value={suhu1} unit="°C" condition={s1Cond} index={0} />
            <SensorRow label="Suhu Sensor 2" value={suhu2} unit="°C" condition={s2Cond} index={1} />
            <SensorRow label="Suhu Sensor 3" value={suhu3} unit="°C" condition={s3Cond} index={2} />
          </div>
        </motion.div>

        {/* Humidity sensors */}
        <motion.div initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} transition={{ delay:0.05 }} className="card">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center">
              <Droplets size={16} className="text-blue-500" />
            </div>
            <h2 className="section-title">Sensor Kelembapan</h2>
          </div>
          <div className="space-y-2">
            <SensorRow label="Kelembapan Sensor 1" value={kelembapan1} unit="%" condition={h1Cond} index={0} />
            <SensorRow label="Kelembapan Sensor 2" value={kelembapan2} unit="%" condition={h2Cond} index={1} />
            <SensorRow label="Kelembapan Sensor 3" value={kelembapan3} unit="%" condition={h3Cond} index={2} />
          </div>
        </motion.div>
      </div>

      {/* Temperature chart */}
      <motion.div initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} transition={{ delay:0.1 }} className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">Grafik Suhu — {TIME_RANGES[rangeKey].label}</h2>
          <span className="text-xs text-sage-400 font-medium">{filtered.length} titik data</span>
        </div>
        <SensorChart
          data={tempChartData}
          lines={['suhu', 'suhu1', 'suhu2', 'suhu3']}
          height={240}
          unit="°C"
          yDomain={[15, 40]}
        />
      </motion.div>

      {/* Humidity chart */}
      <motion.div initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} transition={{ delay:0.15 }} className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">Grafik Kelembapan — {TIME_RANGES[rangeKey].label}</h2>
          <span className="text-xs text-sage-400 font-medium">{filtered.length} titik data</span>
        </div>
        <SensorChart
          data={humChartData}
          lines={['kelembapan', 'kelembapan1', 'kelembapan2', 'kelembapan3']}
          height={240}
          unit="%"
          yDomain={[50, 100]}
        />
      </motion.div>

      {/* Comparison table */}
      <motion.div initial={{ opacity:0,y:16 }} animate={{ opacity:1,y:0 }} transition={{ delay:0.2 }} className="card overflow-x-auto">
        <h2 className="section-title mb-4">Perbandingan Sensor</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left">
              <th className="pb-3 text-sage-400 font-semibold text-xs uppercase tracking-wide">Sensor</th>
              <th className="pb-3 text-sage-400 font-semibold text-xs uppercase tracking-wide">Suhu</th>
              <th className="pb-3 text-sage-400 font-semibold text-xs uppercase tracking-wide">Status Suhu</th>
              <th className="pb-3 text-sage-400 font-semibold text-xs uppercase tracking-wide">Kelembapan</th>
              <th className="pb-3 text-sage-400 font-semibold text-xs uppercase tracking-wide">Status RH</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-200">
            {[
              { n:'1', t:suhu1, tc:s1Cond, h:kelembapan1, hc:h1Cond },
              { n:'2', t:suhu2, tc:s2Cond, h:kelembapan2, hc:h2Cond },
              { n:'3', t:suhu3, tc:s3Cond, h:kelembapan3, hc:h3Cond },
            ].map(row => {
              const tMeta = getConditionMeta(row.tc)
              const hMeta = getConditionMeta(row.hc)
              return (
                <tr key={row.n} className="hover:bg-cream-50 transition-colors">
                  <td className="py-3 font-bold text-forest-500">Sensor {row.n}</td>
                  <td className="py-3 font-semibold tabular-nums">{formatTemp(row.t)}</td>
                  <td className="py-3"><span className={`badge ${tMeta.badge}`}>{tMeta.label}</span></td>
                  <td className="py-3 font-semibold tabular-nums">{formatHumidity(row.h)}</td>
                  <td className="py-3"><span className={`badge ${hMeta.badge}`}>{hMeta.label}</span></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </motion.div>
    </div>
  )
}
