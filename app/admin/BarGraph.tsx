"use client";

import React, { useMemo } from "react";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import { FiTrendingUp, FiCalendar } from "react-icons/fi";

ChartJS.register(BarElement, CategoryScale, Tooltip, LinearScale, Legend);

interface BarGraphProps {
  data: GraphData[];
}

export type GraphData = {
  day: string;
  date: string;
  totalAmount: number;
};

const BarGraph: React.FC<BarGraphProps> = ({ data = [] }) => {
  const labels = data.map((item) => item.day.slice(0, 3));
  const amounts = data.map((item) => item.totalAmount);

  const weeklyTotal = useMemo(() => {
    return amounts.reduce((acc, curr) => acc + curr, 0);
  }, [amounts]);

  const chartData = {
    labels: labels,
    datasets: [
      {
        label: "Sales (KES)",
        data: amounts,
        backgroundColor: "rgba(11, 110, 79, 0.9)",
        hoverBackgroundColor: "rgba(8, 82, 59, 1)",
        borderRadius: 8,
        borderSkipped: false,
        maxBarThickness: 42,
      },
    ],
  };

  const options: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "#14201C",
        titleColor: "#ffffff",
        bodyColor: "#F5C542",
        padding: 12,
        cornerRadius: 10,
        boxPadding: 4,
        callbacks: {
          label: (context: any) => {
            const val = context.parsed.y || 0;
            return ` Revenue: KES ${val.toLocaleString()}`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: "#5B6661",
          font: {
            size: 11,
            weight: "600",
          },
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          color: "rgba(227, 230, 228, 0.8)",
          drawBorder: false,
        },
        ticks: {
          color: "#5B6661",
          font: {
            size: 11,
          },
          callback: (value: any) => {
            if (value >= 1000) {
              return `${(value / 1000).toFixed(0)}k`;
            }
            return value;
          },
        },
      },
    },
  };

  return (
    <div className="bg-white rounded-2xl sm:rounded-2xl border border-surface-line/80 p-4 sm:p-7 shadow-xs flex flex-col justify-between h-full">
      {/* Chart Header */}
      <div className="flex flex-row items-start sm:items-center justify-between gap-3 mb-3 sm:mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-brand-50 text-brand">
              <FiTrendingUp className="text-base" />
            </span>
            <h3 className="font-extrabold text-ink text-base sm:text-lg tracking-tight">
              7-Day Sales Trend
            </h3>
          </div>
          <p className="hidden sm:block text-xs text-ink-muted mt-1">
            Confirmed M-Pesa & Card revenue breakdown by day of the week.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-[11px] font-semibold text-ink-muted block uppercase tracking-wider">
              Weekly Volume
            </span>
            <span className="text-base sm:text-lg font-extrabold text-ink font-sans">
              KES {weeklyTotal.toLocaleString()}
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-xl bg-surface-field text-ink-soft text-xs font-bold border border-surface-line">
            <FiCalendar className="text-xs text-ink-muted" />
            <span>Past 7 Days</span>
          </div>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="relative w-full h-52 sm:h-80">
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
};

export default BarGraph;
