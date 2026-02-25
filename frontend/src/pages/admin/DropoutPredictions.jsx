import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { dropoutAPI, studentAPI } from '../../services/api';
import { AlertTriangle, Search, XCircle, AlertCircle, CheckCircle } from 'lucide-react';

const DropoutPredictions = () => {
  const [highRiskStudents, setHighRiskStudents] = useState([]);
  const [mediumRiskStudents, setMediumRiskStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [predicting, setPredicting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('high'); // 'high', 'medium', 'all'

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [highRiskRes, mediumRiskRes] = await Promise.all([
        dropoutAPI.getHighRisk('high'),
        dropoutAPI.getHighRisk('medium')
      ]);
      setHighRiskStudents(highRiskRes.data.high_risk_students || []);
      setMediumRiskStudents(mediumRiskRes.data.high_risk_students || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePredictAll = async () => {
    setPredicting(true);
    try {
      const allStudentsRes = await studentAPI.getAll();
      const studentIds = allStudentsRes.data.students.map(s => s.id);
      await dropoutAPI.predictBatch(studentIds);
      await fetchData();
      alert('Dropout predictions completed for all students!');
    } catch (error) {
      console.error('Error predicting:', error);
      alert('Error running predictions');
    } finally {
      setPredicting(false);
    }
  };

  const getRiskColor = (level) => {
    const colors = {
      high: 'bg-red-100 text-red-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-green-100 text-green-800'
    };
    return colors[level] || colors.low;
  };

  const getRiskIcon = (level) => {
    switch (level) {
      case 'high':
        return <XCircle className="w-4 h-4" />;
      case 'medium':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <CheckCircle className="w-4 h-4" />;
    }
  };

  const displayedStudents =
    activeTab === 'high'
      ? highRiskStudents
      : activeTab === 'medium'
      ? mediumRiskStudents
      : [...highRiskStudents, ...mediumRiskStudents];

  const filteredStudents = displayedStudents.filter(
    (item) =>
      item.student.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.student.student_id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <Layout role="admin">
        <div className="flex items-center justify-center min-h-96">
          <div className="spinner"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout role="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Dropout Risk Predictions</h1>
            <p className="text-gray-600">Early identification of at-risk students</p>
          </div>
          <button
            onClick={handlePredictAll}
            disabled={predicting}
            className="btn-primary"
          >
            {predicting ? 'Predicting...' : 'Run All Predictions'}
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-100 mb-1">High Risk</p>
                <h3 className="text-3xl font-bold">{highRiskStudents.length}</h3>
                <p className="text-sm text-red-100 mt-1">Immediate attention required</p>
              </div>
              <XCircle className="w-12 h-12 text-red-200" />
            </div>
          </div>

          <div className="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-100 mb-1">Medium Risk</p>
                <h3 className="text-3xl font-bold">{mediumRiskStudents.length}</h3>
                <p className="text-sm text-yellow-100 mt-1">Monitor closely</p>
              </div>
              <AlertCircle className="w-12 h-12 text-yellow-200" />
            </div>
          </div>

          <div className="card bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 mb-1">Total At Risk</p>
                <h3 className="text-3xl font-bold">
                  {highRiskStudents.length + mediumRiskStudents.length}
                </h3>
                <p className="text-sm text-orange-100 mt-1">Need intervention</p>
              </div>
              <AlertTriangle className="w-12 h-12 text-orange-200" />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="card">
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setActiveTab('high')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'high'
                  ? 'bg-red-100 text-red-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              High Risk ({highRiskStudents.length})
            </button>
            <button
              onClick={() => setActiveTab('medium')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'medium'
                  ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Medium Risk ({mediumRiskStudents.length})
            </button>
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'all'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              All At Risk ({highRiskStudents.length + mediumRiskStudents.length})
            </button>
          </div>

          {/* Search */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>

          {/* Students Table */}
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
                    CGPA
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Attendance
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Risk Level
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Risk Score
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                      No at-risk students found
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((item) => (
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
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {item.student.cgpa?.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {item.student.attendance_percentage?.toFixed(1)}%
                      </td>
                      <td className="px-6 py-4">
                        <span className={`badge ${getRiskColor(item.prediction.risk_level)}`}>
                          {getRiskIcon(item.prediction.risk_level)}
                          <span className="ml-1">{item.prediction.risk_level.toUpperCase()}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {(item.prediction.risk_score * 100).toFixed(1)}%
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default DropoutPredictions;