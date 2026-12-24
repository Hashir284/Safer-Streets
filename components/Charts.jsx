'use client';

import { useEffect, useState } from 'react';
import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line, AreaChart, Area,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LabelList,
} from 'recharts';
import { Icon } from './ui';

const COLORS = ['#DC2626', '#FF6B6B', '#F59E0B', '#FFFFFF', '#A1A1AA', '#7F1D1D', '#52525B', '#FCA5A5'];
const axis = { stroke: '#C9C9CF', fontSize: 12.5, tickLine: false, axisLine: { stroke: '#333333' } };
const legendStyle = { fontSize: 12.5, color: '#D4D4D8', fontFamily: 'var(--font-manrope), sans-serif', fontWeight: 600 };
const cursorFill = { fill: 'rgba(220,38,38,.08)' };

function useAnimate() {
  const [animate, setAnimate] = useState(false);
  useEffect(() => {
    setAnimate(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);
  return animate;
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const total = payload.reduce((sum, p) => sum + (Number(p.value) || 0), 0);
  return (
    <div className="min-w-[168px] overflow-hidden rounded-2xl border border-line bg-[#111111]/97 shadow-premium backdrop-blur">
      <span className="block h-1 bg-gradient-to-r from-crimson to-bright" aria-hidden="true" />
      <div className="px-4 py-3">
        {label && <p className="mb-1.5 font-display text-[13px] font-bold text-white">{label}</p>}
        {payload.map((p) => (
          <p key={p.dataKey} className="flex items-center gap-2 py-0.5 text-xs text-muted">
            <span className="h-2.5 w-2.5 shrink-0 rounded-[4px]" style={{ background: p.color || p.fill || p.payload?.fill }} />
            <span className="flex-1">{p.name}</span>
            <b className="font-display text-[13px] text-white">{Number(p.value).toLocaleString('en-PK')}</b>
            {total > 0 && payload.length > 1 && (
              <span className="w-10 text-right text-[11px] text-muted">{Math.round((Number(p.value) / total) * 100)}%</span>
            )}
          </p>
        ))}
      </div>
    </div>
  );
}

function ChartEmpty({ label = 'No data yet for this view.' }) {
  return (
    <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-onyx/50 px-6 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-crimson/10 text-bright">
        <Icon name="faChartLine" />
      </span>
      <p className="mt-3 text-sm font-semibold text-white">Nothing to chart yet</p>
      <p className="mt-1 max-w-[260px] text-xs leading-relaxed text-muted">{label}</p>
    </div>
  );
}
const hasData = (data) => Array.isArray(data) && data.some((d) => Object.values(d).some((v) => typeof v === 'number' && v > 0));

export function ChartCard({ title, subtitle, children, className = '', action, badge, height = 260 }) {
  return (
    <section className={`panel-rich group relative overflow-hidden rounded-[28px] p-6 transition hover:border-crimson/55 sm:p-7 ${className}`}>
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-crimson/70 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="flex items-center gap-3 font-display text-xl font-bold tracking-tight text-white">
            <span className="h-5 w-1 shrink-0 rounded-full bg-gradient-to-b from-crimson to-bright" aria-hidden="true" />
            <span className="truncate">{title}</span>
          </h3>
          {subtitle && <p className="mt-1.5 pl-4 text-sm leading-relaxed text-[#c9c9cf]">{subtitle}</p>}
        </div>
        {badge && (
          <span className="shrink-0 rounded-full border border-crimson/40 bg-crimson/10 px-2.5 py-1 font-heading text-[10px] font-bold uppercase tracking-wider text-bright">{badge}</span>
        )}
        {action}
      </div>
      <div className="mt-4" style={{ height }}>{children}</div>
    </section>
  );
}

export function CategoryBar({ data = [] }) {
  const animate = useAnimate();
  if (!hasData(data)) return <ChartEmpty label="Category counts appear once hazard reports are submitted." />;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data.slice(0, 8)} layout="vertical" margin={{ left: 8, right: 34 }}>
        <defs>
          <linearGradient id="srkCategory" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7F1D1D" /><stop offset="100%" stopColor="#FF6B6B" />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#292929" horizontal={false} />
        <XAxis type="number" {...axis} allowDecimals={false} />
        <YAxis type="category" dataKey="name" width={118} {...axis} />
        <Tooltip content={<ChartTooltip />} cursor={cursorFill} />
        <Bar dataKey="value" name="Reports" fill="url(#srkCategory)" radius={[0, 8, 8, 0]}
          isAnimationActive={animate} animationDuration={900}>
          <LabelList dataKey="value" position="right" fill="#F8F8F8" fontSize={11} fontWeight={700} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function StatusDonut({ data = [] }) {
  const animate = useAnimate();
  if (!hasData(data)) return <ChartEmpty label="Status distribution appears once reports enter the workflow." />;
  const total = data.reduce((sum, d) => sum + (Number(d.value) || 0), 0);
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={62} outerRadius={92}
          paddingAngle={3} stroke="#111111" strokeWidth={2} cornerRadius={6}
          isAnimationActive={animate} animationDuration={900}>
          {data.map((entry, i) => <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />)}
        </Pie>
        <text x="50%" y="47%" textAnchor="middle" fill="#FFFFFF" fontSize={26} fontWeight={800}
          fontFamily="var(--font-space), sans-serif">{total.toLocaleString('en-PK')}</text>
        <text x="50%" y="56%" textAnchor="middle" fill="#A1A1AA" fontSize={10} fontWeight={700} letterSpacing={2}>REPORTS</text>
        <Tooltip content={<ChartTooltip />} />
        <Legend wrapperStyle={legendStyle} iconType="circle" iconSize={8} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function MonthlyArea({ data = [] }) {
  const animate = useAnimate();
  if (!hasData(data)) return <ChartEmpty label="Monthly submitted vs resolved trends build up over time." />;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ left: -14, right: 12, top: 6 }}>
        <defs>
          <linearGradient id="srkSubmitted" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DC2626" stopOpacity={0.5} />
            <stop offset="100%" stopColor="#DC2626" stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id="srkResolved" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.22} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0.01} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#292929" vertical={false} />
        <XAxis dataKey="month" {...axis} />
        <YAxis {...axis} allowDecimals={false} />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#DC2626', strokeOpacity: 0.35 }} />
        <Legend wrapperStyle={legendStyle} iconType="circle" iconSize={8} />
        <Area type="monotone" dataKey="submitted" name="Submitted" stroke="#FF6B6B" strokeWidth={2.5}
          fill="url(#srkSubmitted)" activeDot={{ r: 5, fill: '#DC2626', stroke: '#fff', strokeWidth: 2 }}
          isAnimationActive={animate} animationDuration={900} />
        <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#FFFFFF" strokeWidth={2}
          fill="url(#srkResolved)" activeDot={{ r: 5, fill: '#111111', stroke: '#fff', strokeWidth: 2 }}
          isAnimationActive={animate} animationDuration={900} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function AreaBar({ data = [] }) {
  const animate = useAnimate();
  if (!hasData(data)) return <ChartEmpty label="Area concentration appears once reports carry locations." />;
  const rows = data.slice(0, 10);
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={rows} margin={{ left: -14, right: 12, top: 18 }}>
        <CartesianGrid stroke="#292929" vertical={false} />
        <XAxis dataKey="name" {...axis} interval={0} angle={-24} textAnchor="end" height={64} />
        <YAxis {...axis} allowDecimals={false} />
        <Tooltip content={<ChartTooltip />} cursor={cursorFill} />
        <Bar dataKey="value" name="Reports" radius={[8, 8, 0, 0]} isAnimationActive={animate} animationDuration={900}>
          {rows.map((entry, i) => <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />)}
          <LabelList dataKey="value" position="top" fill="#A1A1AA" fontSize={10} fontWeight={700} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function TeamWorkload({ data = [] }) {
  const animate = useAnimate();
  if (!hasData(data)) return <ChartEmpty label="Team workload appears once assignments are made." />;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ left: -14, right: 12, top: 6 }}>
        <defs>
          <linearGradient id="srkActive" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF6B6B" /><stop offset="100%" stopColor="#991B1B" />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#292929" vertical={false} />
        <XAxis dataKey="name" {...axis} interval={0} angle={data.length > 4 ? -18 : 0} textAnchor={data.length > 4 ? 'end' : 'middle'} height={data.length > 4 ? 52 : 30} />
        <YAxis {...axis} allowDecimals={false} />
        <Tooltip content={<ChartTooltip />} cursor={cursorFill} />
        <Legend wrapperStyle={legendStyle} iconType="circle" iconSize={8} />
        <Bar dataKey="active" name="Active" stackId="a" fill="url(#srkActive)" isAnimationActive={animate} animationDuration={900} />
        <Bar dataKey="resolved" name="Resolved" stackId="a" fill="#FFFFFF" radius={[8, 8, 0, 0]} isAnimationActive={animate} animationDuration={900} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function SeverityLine({ data = [] }) {
  const animate = useAnimate();
  if (!hasData(data)) return <ChartEmpty label="Severity distribution appears once citizens suggest severities." />;
  const order = ['Low', 'Medium', 'High', 'Critical'];
  const sorted = [...data].sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={sorted} margin={{ left: -14, right: 16, top: 14 }}>
        <defs>
          <linearGradient id="srkSeverity" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#A1A1AA" /><stop offset="55%" stopColor="#FF6B6B" /><stop offset="100%" stopColor="#DC2626" />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#292929" vertical={false} />
        <XAxis dataKey="name" {...axis} />
        <YAxis {...axis} allowDecimals={false} />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#DC2626', strokeOpacity: 0.35 }} />
        <Line type="monotone" dataKey="value" name="Reports" stroke="url(#srkSeverity)" strokeWidth={3}
          dot={{ fill: '#DC2626', stroke: '#fff', strokeWidth: 2, r: 5 }}
          activeDot={{ r: 7, fill: '#DC2626', stroke: '#fff', strokeWidth: 2 }}
          isAnimationActive={animate} animationDuration={900}>
          <LabelList dataKey="value" position="top" offset={10} fill="#F8F8F8" fontSize={11} fontWeight={700} />
        </Line>
      </LineChart>
    </ResponsiveContainer>
  );
}
