/**
 * StockChart Component - Price chart using Chart.js
 */
import React, { useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const StockChart = ({ priceHistory, trend, stockName }) => {
  const chartRef = useRef(null);

  // Determine colors based on trend
  const isUpTrend = trend === 'up';
  const lineColor = isUpTrend ? '#00D09C' : '#E31C25';
  const gradientColor = isUpTrend
    ? 'rgba(0, 208, 156, 0.1)'
    : 'rgba(227, 28, 37, 0.1)';

  // Prepare chart data
  const labels = priceHistory.map((item) => {
    const date = new Date(item.date);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  });

  const prices = priceHistory.map((item) => item.price);

  const data = {
    labels,
    datasets: [
      {
        label: 'Price',
        data: prices,
        borderColor: lineColor,
        backgroundColor: gradientColor,
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 4,
        pointHoverBackgroundColor: lineColor,
        pointHoverBorderColor: '#ffffff',
        pointHoverBorderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        enabled: true,
        backgroundColor: '#1A1A1A',
        titleColor: '#F5F5F5',
        bodyColor: '#9E9E9E',
        borderColor: '#333333',
        borderWidth: 1,
        padding: 12,
        displayColors: false,
        callbacks: {
          title: (context) => context[0].label,
          label: (context) => {
            const value = context.parsed.y;
            return `₹${value.toLocaleString('en-IN', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`;
          },
        },
      },
    },
    scales: {
      x: {
        display: true,
        grid: {
          display: false,
          drawBorder: false,
        },
        ticks: {
          color: '#616161',
          font: {
            size: 10,
          },
          maxTicksLimit: 7,
        },
      },
      y: {
        display: true,
        position: 'right',
        grid: {
          color: 'rgba(68, 68, 68, 0.3)',
          drawBorder: false,
        },
        ticks: {
          color: '#616161',
          font: {
            size: 10,
          },
          callback: (value) =>
            '₹' +
            value.toLocaleString('en-IN', {
              minimumFractionDigits: 0,
              maximumFractionDigits: 0,
            }),
        },
      },
    },
  };

  return (
    <div className="chart-container">
      <Line ref={chartRef} data={data} options={options} />
    </div>
  );
};

export default StockChart;
