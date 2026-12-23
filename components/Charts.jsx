'use client';

import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line, AreaChart, Area,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts';

const COLORS = ['#DC2626', '#FF6B6B', '#F59E0B', '#FFFFFF', '#A1A1AA', '#7F1D1D', '#52525B', '#FCA5A5'];
const axis = { stroke: '#A1A1AA', fontSize: 11, tickLine: false, axisLine: { stroke: '#333333' } };

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-2xl border border-line bg-onyx px-4 py-3 shadow-premium">
      {label && <p className="mb-1 font-heading text-xs font-bold text-white">{label}</p>}
      {payload.map((p) => (
        <p key={p.dataKey} className="text-xs text-muted">
          <span className="mr-2 inline-block h-2 w-2 rounded-full" style={{ background: p.color || p.fill }} />
          {p.name}: <b className="text-white">{p.value}</b>
        </p>
      ))}
    </div>
  );
}

export function ChartCard({ title, subtitle, children, className = '' }) {
  return (
    <section className={`card p-5 sm:p-6 ${className}`}>
      <h3 className="font-display text-base font-bold text-white">{title}</h3>
      {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
      <div className="mt-4 h-[260px]">{children}</div>
    </section>
  );
}

export function CategoryBar({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data.slice(0, 8)} layout="vertical" margin={{ left: 8, right: 16 }}>
        <CartesianGrid stroke="#292929" horizontal={false} />
        <XAxis type="number" {...axis} allowDecimals={false} />
        <YAxis type="category" dataKey="name" width={118} {...axis} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(220,38,38,.08)' }} />
        <Bar dataKey="value" name="Reports" fill="#DC2626" radius={[0, 8, 8, 0]} animationDuration={900} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function StatusDonut({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={62} outerRadius={92} paddingAngle={3} stroke="#111111" strokeWidth={2} animationDuration={900}>
          {data.map((entry, i) => <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />)}
        </Pie>
        <Tooltip content={<ChartTooltip />} />
        <Legend wrapperStyle={{ fontSize: 11, color: '#A1A1AA' }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function MonthlyArea({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ left: -14, right: 12 }}>
        <defs>
          <linearGradient id="srkSubmitted" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DC2626" stopOpacity={0.45} />
            <stop offset="100%" stopColor="#DC2626" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#292929" vertical={false} />
        <XAxis dataKey="month" {...axis} />
        <YAxis {...axis} allowDecimals={false} />
        <Tooltip content={<ChartTooltip />} />
        <Legend wrapperStyle={{ fontSize: 11, color: '#A1A1AA' }} />
        <Area type="monotone" dataKey="submitted" name="Submitted" stroke="#DC2626" strokeWidth={2.5} fill="url(#srkSubmitted)" animationDuration={900} />
        <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#FFFFFF" strokeWidth={2} fill="rgba(255,255,255,.06)" animationDuration={900} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function AreaBar({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data.slice(0, 10)} margin={{ left: -14, right: 12 }}>
        <CartesianGrid stroke="#292929" vertical={false} />
        <XAxis dataKey="name" {...axis} interval={0} angle={-24} textAnchor="end" height={64} />
        <YAxis {...axis} allowDecimals={false} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(220,38,38,.08)' }} />
        <Bar dataKey="value" name="Reports" radius={[8, 8, 0, 0]} animationDuration={900}>
          {data.slice(0, 10).map((entry, i) => <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function TeamWorkload({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ left: -14, right: 12 }}>
        <CartesianGrid stroke="#292929" vertical={false} />
        <XAxis dataKey="name" {...axis} />
        <YAxis {...axis} allowDecimals={false} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(220,38,38,.08)' }} />
        <Legend wrapperStyle={{ fontSize: 11, color: '#A1A1AA' }} />
        <Bar dataKey="active" name="Active" stackId="a" fill="#DC2626" radius={[0, 0, 0, 0]} animationDuration={900} />
        <Bar dataKey="resolved" name="Resolved" stackId="a" fill="#FFFFFF" radius={[8, 8, 0, 0]} animationDuration={900} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function SeverityLine({ data }) {
  const order = ['Low', 'Medium', 'High', 'Critical'];
  const sorted = [...data].sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={sorted} margin={{ left: -14, right: 16 }}>
        <CartesianGrid stroke="#292929" vertical={false} />
        <XAxis dataKey="name" {...axis} />
        <YAxis {...axis} allowDecimals={false} />
        <Tooltip content={<ChartTooltip />} />
        <Line type="monotone" dataKey="value" name="Reports" stroke="#FF6B6B" strokeWidth={3}
          dot={{ fill: '#DC2626', stroke: '#fff', strokeWidth: 2, r: 5 }} animationDuration={900} />
      </LineChart>
    </ResponsiveContainer>
  );
}
