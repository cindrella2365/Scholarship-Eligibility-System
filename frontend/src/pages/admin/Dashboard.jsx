import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { dashboardAPI } from '../../services/api';
import {
  Users,
  Award,
  AlertTriangle,
  TrendingUp,
  GraduationCap,
  CheckCircle2
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await dashboardAPI.getAdminStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout role="admin">
        <div className="flex items-center justify-center min-h-96">
          <div className="spinner"></div>
        </div>
      </Layout>
    );
  }

  const StatCard = ({ icon: Icon, title, value, subtitle, color, bgColor }) => (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-gray-900 mb-2">{value}</h3>
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
        <div className={`${bgColor} p-3 rounded-lg`}>
          <Icon className={`w-6 h-6 ${color}`} />
        </div>
      </div>
    </div>
  );

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  return (
    <Layout role="admin">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">
            Overview of student scholarships and dropout predictions
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            icon={Users}
            title="Total Students"
            value={stats?.overview?.total_students || 0}
            color="text-blue-600"
            bgColor="bg-blue-100"
          />
          <StatCard
            icon={Award}
            title="Scholarship Eligible"
            value={stats?.overview?.scholarship_eligible || 0}
            subtitle={`${((stats?.overview?.scholarship_eligible / stats?.overview?.total_students) * 100 || 0).toFixed(1)}% of students`}
            color="text-green-600"
            bgColor="bg-green-100"
          />
          <StatCard
            icon={AlertTriangle}
            title="High Risk Students"
            value={stats?.overview?.high_risk_students || 0}
            subtitle="Require immediate attention"
            color="text-red-600"
            bgColor="bg-red-100"
          />
          <StatCard
            icon={TrendingUp}
            title="Medium Risk"
            value={stats?.overview?.medium_risk_students || 0}
            subtitle="Need monitoring"
            color="text-yellow-600"
            bgColor="bg-yellow-100"
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Department Distribution */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Students by Department
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats?.department_distribution || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="department" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Year Distribution */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Students by Year
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats?.year_distribution || []}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ year, count }) => `Year ${year}: ${count}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {(stats?.year_distribution || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Academic Performance */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-blue-100 p-2 rounded-lg">
                <GraduationCap className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Academic Performance
                </h3>
                <p className="text-sm text-gray-500">Average metrics</p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Average CGPA</span>
                  <span className="text-sm font-bold text-gray-900">
                    {stats?.overview?.average_cgpa?.toFixed(2) || '0.00'} / 10.0
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${(stats?.overview?.average_cgpa / 10) * 100 || 0}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Average Attendance</span>
                  <span className="text-sm font-bold text-gray-900">
                    {stats?.overview?.average_attendance?.toFixed(1) || '0.0'}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full"
                    style={{ width: `${stats?.overview?.average_attendance || 0}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button className="w-full btn-primary text-left flex items-center gap-3 py-3">
                <Award className="w-5 h-5" />
                <span>Generate Scholarship Report</span>
              </button>
              <button className="w-full btn-secondary text-left flex items-center gap-3 py-3">
                <AlertTriangle className="w-5 h-5" />
                <span>View At-Risk Students</span>
              </button>
              <button className="w-full btn-secondary text-left flex items-center gap-3 py-3">
                <CheckCircle2 className="w-5 h-5" />
                <span>Run Batch Predictions</span>
              </button>
            </div>
          </div>
        </div>

        {/* Recent Predictions */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Recent Scholarship Predictions
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Student ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Confidence
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {(stats?.recent_scholarship_predictions || []).slice(0, 5).map((pred) => (
                  <tr key={pred.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(pred.prediction_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      Student #{pred.student_id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`badge ${
                          pred.is_eligible ? 'badge-success' : 'badge-danger'
                        }`}
                      >
                        {pred.is_eligible ? 'Eligible' : 'Not Eligible'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {(pred.confidence_score * 100).toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;