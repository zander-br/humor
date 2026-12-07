"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceArea,
} from "recharts";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { getScoreColor, classifyScore, SCORE_EMOJI } from "@/lib/scoring";
import { useTheme } from "@/components/ThemeProvider";
import type { MoodEntry, ChartDataPoint } from "@/types";

interface MoodChartProps {
  entries: MoodEntry[];
  onSelectEntry: (entry: MoodEntry) => void;
}

function prepareChartData(entries: MoodEntry[]): ChartDataPoint[] {
  return entries
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((entry) => ({
      date: entry.date,
      displayDate: format(parseISO(entry.date + "T00:00:00"), "dd/MM", { locale: ptBR }),
      score: entry.score,
      classification: classifyScore(entry.score),
      entry,
    }));
}


interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartDataPoint }>;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const data = payload[0].payload;
  const color = getScoreColor(data.score);
  const emoji = SCORE_EMOJI[data.classification];
  const fullDate = format(parseISO(data.date + "T00:00:00"), "EEEE, d MMM", {
    locale: ptBR,
  });

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-700 p-3.5 min-w-[160px]">
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1.5 capitalize">{fullDate}</p>
      <div className="flex items-center gap-2">
        <span className="text-2xl">{emoji}</span>
        <div>
          <p className="text-xl font-bold" style={{ color }}>
            {data.score}
            <span className="text-xs text-gray-400 dark:text-slate-500 font-normal ml-1">/100</span>
          </p>
          <p className="text-xs font-semibold" style={{ color }}>
            {data.classification}
          </p>
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full py-8 text-center">
      <div className="text-5xl mb-3">📊</div>
      <p className="text-gray-500 dark:text-gray-400 font-medium">Nenhum registro ainda</p>
      <p className="text-gray-400 dark:text-slate-500 text-sm mt-1">
        Faça seu primeiro check-in para ver o gráfico
      </p>
    </div>
  );
}

export function MoodChart({ entries, onSelectEntry }: MoodChartProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  if (entries.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700 p-6 h-72">
        <EmptyState />
      </div>
    );
  }

  const data = prepareChartData(entries);

  // Colors that adapt to theme (used in SVG/Recharts inline props)
  const gridColor = isDark ? "#2d2847" : "#f1f1f1";
  const tickColor = isDark ? "#6b7280" : "#9ca3af";
  const dotStroke = isDark ? "#1a1527" : "#ffffff";

  return (
    <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700 p-5 sm:p-6">
      <div className="mb-4">
        <h2 className="text-base font-bold text-gray-900 dark:text-white">
          Evolução do Humor
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          Clique em um ponto para ver os detalhes do dia
        </p>
      </div>

      {/* Score bands legend */}
      <div className="flex flex-wrap gap-2 mb-4">
        {[
          { label: "Muito baixo", color: "#ef4444" },
          { label: "Baixo", color: "#f97316" },
          { label: "Moderado", color: "#eab308" },
          { label: "Bom", color: "#22c55e" },
          { label: "Muito bom", color: "#10b981" },
        ].map((band) => (
          <div key={band.label} className="flex items-center gap-1.5">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: band.color }}
            />
            <span className="text-xs text-gray-500 dark:text-gray-400">{band.label}</span>
          </div>
        ))}
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            onClick={(e) => {
              if (e?.activePayload?.[0]) {
                const point = e.activePayload[0].payload as ChartDataPoint;
                onSelectEntry(point.entry);
              }
            }}
            style={{ cursor: "pointer" }}
          >
            <defs>
              <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#7c3aed" stopOpacity={isDark ? 0.4 : 0.3} />
                <stop offset="95%" stopColor="#7c3aed" stopOpacity={0.03} />
              </linearGradient>
            </defs>

            {/* Score band backgrounds */}
            <ReferenceArea y1={0} y2={25} fill={isDark ? "#ef444408" : "#ef444412"} />
            <ReferenceArea y1={25} y2={45} fill={isDark ? "#f9731608" : "#f9731610"} />
            <ReferenceArea y1={45} y2={65} fill={isDark ? "#eab30808" : "#eab30810"} />
            <ReferenceArea y1={65} y2={85} fill={isDark ? "#22c55e08" : "#22c55e10"} />
            <ReferenceArea y1={85} y2={100} fill={isDark ? "#10b98108" : "#10b98112"} />

            <CartesianGrid
              strokeDasharray="3 3"
              stroke={gridColor}
              vertical={false}
            />
            <XAxis
              dataKey="displayDate"
              tick={{ fontSize: 11, fill: tickColor }}
              axisLine={false}
              tickLine={false}
              dy={6}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fontSize: 11, fill: tickColor }}
              axisLine={false}
              tickLine={false}
              ticks={[0, 25, 50, 75, 100]}
            />
            <Tooltip content={<CustomTooltip />} />

            {/* Reference lines for score bands */}
            <ReferenceLine y={25} stroke="#ef4444" strokeDasharray="4 4" strokeOpacity={0.4} />
            <ReferenceLine y={45} stroke="#f97316" strokeDasharray="4 4" strokeOpacity={0.4} />
            <ReferenceLine y={65} stroke="#eab308" strokeDasharray="4 4" strokeOpacity={0.4} />
            <ReferenceLine y={85} stroke="#22c55e" strokeDasharray="4 4" strokeOpacity={0.4} />

            <Area
              type="monotone"
              dataKey="score"
              stroke="#7c3aed"
              strokeWidth={2.5}
              fill="url(#scoreGradient)"
              dot={(props: { cx?: number; cy?: number; payload?: ChartDataPoint; index?: number }) => {
                const { cx = 0, cy = 0, payload } = props;
                if (!payload) return <circle key={`dot-empty-${props.index}`} />;
                const color = getScoreColor(payload.score);
                return (
                  <circle
                    key={`dot-${payload.date}`}
                    cx={cx}
                    cy={cy}
                    r={5}
                    fill={color}
                    stroke={dotStroke}
                    strokeWidth={2}
                    style={{ cursor: "pointer" }}
                  />
                );
              }}
              activeDot={{
                r: 7,
                fill: "#7c3aed",
                stroke: dotStroke,
                strokeWidth: 2.5,
                style: { cursor: "pointer" },
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
