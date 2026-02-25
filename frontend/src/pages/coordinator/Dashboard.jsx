import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { dashboardAPI } from '../../services/api';
import { AlertTriangle, Users, TrendingUp, BookOpen, Bell } from 'lucide-react';

const CoordinatorDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await dashboardAPI.getCoordinatorStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout role="coordinator">
        <div className="flex items-center justify-center min-h-96">
          <div className="spinner"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout role="coordinator">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Coordinator Dashboard</h1>
          <p className="text-gray-600">Monitor and support at-risk students</p>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="card bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 mb-1">Total At-Risk</p>
                <h3 className="text-3xl font-bold">
                  {stats?.overview?.total_at_risk || 0}
                </h3>
              </div>
              <AlertTriangle className="w-12 h-12 text-orange-200" />
            </div>
          </div>

          <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-100 mb-1">High Risk</p>
                <h3 className="text-3xl font-bold">
                  {stats?.overview?.high_risk_count || 0}
                </h3>
              </div>
              <Users className="w-12 h-12 text-red-200" />
            </div>
          </div>

          <div className="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-100 mb-1">Medium Risk</p>
                <h3 className="text-3xl font-bold">
                  {stats?.overview?.medium_risk_count || 0}
                </h3>
              </div>
              <TrendingUp className="w-12 h-12 text-yellow-200" />
            </div>
          </div>

          <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 mb-1">Low CGPA</p>
                <h3 className="text-3xl font-bold">
                  {stats?.overview?.low_cgpa_students || 0}
                </h3>
              </div>
              <BookOpen className="w-12 h-12 text-blue-200" />
            </div>
          </div>
        </div>

        {/* At-Risk Students Preview */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">At-Risk Students Overview</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Student
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Department
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Risk Level
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    CGPA
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Attendance
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {(stats?.at_risk_students || []).slice(0, 5).map((item) => (
                  <tr key={item.student.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-medium text-gray-900">{item.student.full_name}</div>
                        <div className="text-sm text-gray-500">{item.student.student_id}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {item.student.department}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`badge ${
                        item.prediction.risk_level === 'high' 
                          ? 'badge-danger' 
                          : 'badge-warning'
                      }`}>
                        {item.prediction.risk_level.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {item.student.cgpa?.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {item.student.attendance_percentage?.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {(stats?.at_risk_students || []).length > 5 && (
            <div className="mt-4 text-center">
              <a href="/coordinator/at-risk" className="text-blue-600 hover:text-blue-700 font-medium">
                View all at-risk students →
              </a>
            </div>
          )}
        </div>

        {/* Recent Alerts */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Bell className="w-5 h-5" />
            Recent Alerts
          </h2>
          <div className="space-y-3">
            {(stats?.recent_alerts || []).slice(0, 5).map((alert) => (
              <div key={alert.id} className="flex items-start gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{alert.title}</h4>
                  <p className="text-sm text-gray-600">{alert.message}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(alert.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
            {(stats?.recent_alerts || []).length === 0 && (
              <p className="text-center text-gray-500 py-4">No recent alerts</p>
            )}
          </div>
        </div>

        {/* Action Items */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Metrics</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Low CGPA Students</span>
                <span className="badge badge-danger">
                  {stats?.overview?.low_cgpa_students || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Low Attendance</span>
                <span className="badge badge-warning">
                  {stats?.overview?.low_attendance_students || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Students with Backlogs</span>
                <span className="badge badge-warning">
                  {stats?.overview?.students_with_backlogs || 0}
                </span>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button className="w-full btn-primary text-left flex items-center gap-3 py-3">
                <Users className="w-5 h-5" />
                <span>View All At-Risk Students</span>
              </button>
              <button className="w-full btn-secondary text-left flex items-center gap-3 py-3">
                <Bell className="w-5 h-5" />
                <span>Send Intervention Notification</span>
              </button>
              <button className="w-full btn-secondary text-left flex items-center gap-3 py-3">
                <TrendingUp className="w-5 h-5" />
                <span>Generate Progress Report</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CoordinatorDashboard;