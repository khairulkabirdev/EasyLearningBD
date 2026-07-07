import { 
  Users, 
  DollarSign, 
  Zap, 
  Activity, 
  BarChart, 
  Link, 
  Shield, 
  CreditCard,
  TrendingUp,
  TrendingDown
} from "lucide-react";
import { DashboardMetric } from "../types";

const iconMap: Record<string, any> = {
  "users": Users,
  "dollar-sign": DollarSign,
  "zap": Zap,
  "activity": Activity,
  "bar-chart": BarChart,
  "link": Link,
  "shield": Shield,
  "credit-card": CreditCard
};

interface DashboardMetricsProps {
  metrics: DashboardMetric[];
}

export default function DashboardMetrics({ metrics }: DashboardMetricsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
      {metrics.map((metric, index) => {
        const IconComponent = iconMap[metric.iconName] || BarChart;
        return (
          <div
            key={index}
            id={`metric-card-${metric.title.toLowerCase().replace(/\s+/g, "-")}`}
            className="p-5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800/80 rounded-xl shadow-sm hover:shadow-md dark:hover:border-slate-700/60 transition-all duration-200"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wide font-sans">
                {metric.title}
              </span>
              <div className="p-2 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-lg text-slate-600 dark:text-slate-400">
                <IconComponent className="w-4 h-4" />
              </div>
            </div>

            <div className="flex items-baseline space-x-2">
              <span className="text-2xl font-bold font-sans tracking-tight text-slate-950 dark:text-slate-100">
                {metric.value}
              </span>
            </div>

            <div className="flex items-center space-x-1.5 mt-2.5">
              <div className={`flex items-center space-x-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded font-mono ${
                metric.isPositive 
                  ? "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400" 
                  : "bg-rose-500/10 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400"
              }`}>
                {metric.isPositive ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
                <span>{metric.change.split(" ")[0]}</span>
              </div>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                {metric.change.split(" ").slice(1).join(" ")}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
