import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { dashboardAPI } from '../../services/api';
import { BarChart3, TrendingUp, Download, FileText } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Analytics = () => {
  const [dropoutTrends, setDropoutTrends] = useState(null);
  const [scholarshipTrends, setScholarshipTrends] = useState(null);
  const [performanceTrends, setPerformanceTrends] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('6months');

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const fetchAnalytics = async () => {
  setLoading(true);
  try {
    const response = await dashboardAPI.getAdminStats();

    const data = response.data;

    setDropoutTrends(data.dropout_trends || { data: [] });
    setScholarshipTrends(data.scholarship_trends || { data: [] });
    setPerformanceTrends(data.performance_trends || {});
  } catch (error) {
    console.error('Error fetching analytics:', error);
  } finally {
    setLoading(false);
  }
};

  const handleGenerateReport = async () => {
    try {
      const response = await analyticsAPI.generateReport({
        report_type: 'comprehensive',
        filters: {}
      });
      console.log('Report generated:', response.data);
      alert('Report generated successfully!');
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Error generating report');
    }
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  if (loading) {
    return (
      <Layout role="admin">
        <div className="flex items-center justify-center min-h-96">
          <div className="spinner"></div>
        </div>
      </Layout>
    );
  }

  // Prepare CGPA distribution data for pie chart
  const cgpaDistributionData = performanceTrends?.cgpa_distribution
    ? Object.entries(performanceTrends.cgpa_distribution).map(([key, value]) => ({
        name: key,
        value: value
      }))
    : [];

  return (
    <Layout role="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics & Reports</h1>
            <p className="text-gray-600">Comprehensive data analysis and insights</p>
          </div>
          <div className="flex gap-3">
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="input-field w-40"
            >
              <option value="1month">1 Month</option>
              <option value="3months">3 Months</option>
              <option value="6months">6 Months</option>
              <option value="1year">1 Year</option>
            </select>
            <button onClick={handleGenerateReport} className="btn-primary flex items-center gap-2">
              <Download className="w-4 h-4" />
              Generate Report
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 mb-1">Average CGPA</p>
                <h3 className="text-3xl font-bold">
                  {performanceTrends?.average_cgpa?.toFixed(2) || '0.00'}
                </h3>
              </div>
              <TrendingUp className="w-12 h-12 text-blue-200" />
            </div>
          </div>

          <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 mb-1">Average Attendance</p>
                <h3 className="text-3xl font-bold">
                  {performanceTrends?.average_attendance?.toFixed(1) || '0.0'}%
                </h3>
              </div>
              <BarChart3 className="w-12 h-12 text-green-200" />
            </div>
          </div>

          <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 mb-1">Data Period</p>
                <h3 className="text-2xl font-bold">{period.replace('months', ' Months').replace('year', ' Year')}</h3>
              </div>
              <FileText className="w-12 h-12 text-purple-200" />
            </div>
          </div>
        </div>

        {/* Dropout Trends */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Dropout Risk Trends</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={dropoutTrends?.data || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="high" stroke="#ef4444" name="High Risk" strokeWidth={2} />
              <Line type="monotone" dataKey="medium" stroke="#f59e0b" name="Medium Risk" strokeWidth={2} />
              <Line type="monotone" dataKey="low" stroke="#10b981" name="Low Risk" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Scholarship Trends */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Scholarship Eligibility Trends</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={scholarshipTrends?.data || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="eligible" fill="#10b981" name="Eligible" />
              <Bar dataKey="not_eligible" fill="#ef4444" name="Not Eligible" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* CGPA Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">CGPA Distribution</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={cgpaDistributionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {cgpaDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Key Insights</h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                <div>
                  <h3 className="font-semibold text-gray-900">Performance Tracking</h3>
                  <p className="text-sm text-gray-600">
                    Monitor student academic performance over time with detailed CGPA analysis
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                <div>
                  <h3 className="font-semibold text-gray-900">Trend Analysis</h3>
                  <p className="text-sm text-gray-600">
                    Identify patterns in scholarship eligibility and dropout risk over selected periods
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                <div>
                  <h3 className="font-semibold text-gray-900">Data-Driven Decisions</h3>
                  <p className="text-sm text-gray-600">
                    Use comprehensive analytics to make informed decisions about student support
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                <div>
                  <h3 className="font-semibold text-gray-900">Report Generation</h3>
                  <p className="text-sm text-gray-600">
                    Export detailed reports for institutional review and planning
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Analytics;