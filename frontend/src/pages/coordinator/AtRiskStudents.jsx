import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { dropoutAPI } from '../../services/api';
import { AlertTriangle, Search, User, Mail, Phone, XCircle, AlertCircle } from 'lucide-react';

const AtRiskStudents = () => {
  const [highRiskStudents, setHighRiskStudents] = useState([]);
  const [mediumRiskStudents, setMediumRiskStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);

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

  const allAtRiskStudents = [...highRiskStudents, ...mediumRiskStudents];

  const filteredStudents = allAtRiskStudents.filter(item =>
    item.student.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.student.student_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.student.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRiskColor = (level) => {
    return level === 'high' ? 'text-red-600 bg-red-100' : 'text-yellow-600 bg-yellow-100';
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">At-Risk Students</h1>
          <p className="text-gray-600">Monitor and provide support to students who need intervention</p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-100 mb-1">High Risk</p>
                <h3 className="text-3xl font-bold">{highRiskStudents.length}</h3>
                <p className="text-sm text-red-100 mt-1">Immediate attention</p>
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
                <p className="text-orange-100 mb-1">Total At-Risk</p>
                <h3 className="text-3xl font-bold">{allAtRiskStudents.length}</h3>
                <p className="text-sm text-orange-100 mt-1">Need support</p>
              </div>
              <AlertTriangle className="w-12 h-12 text-orange-200" />
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="card">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, student ID, or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
        </div>

        {/* Students List */}
        <div className="grid grid-cols-1 gap-4">
          {filteredStudents.length === 0 ? (
            <div className="card text-center py-12">
              <AlertTriangle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No students found</h3>
              <p className="text-gray-600">
                {searchTerm ? 'Try adjusting your search criteria' : 'No at-risk students at this time'}
              </p>
            </div>
          ) : (
            filteredStudents.map((item) => (
              <div
                key={item.student.id}
                className="card hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setSelectedStudent(selectedStudent?.id === item.student.id ? null : item)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className={`p-3 rounded-full ${
                      item.prediction.risk_level === 'high' ? 'bg-red-100' : 'bg-yellow-100'
                    }`}>
                      <User className={`w-6 h-6 ${
                        item.prediction.risk_level === 'high' ? 'text-red-600' : 'text-yellow-600'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {item.student.full_name}
                        </h3>
                        <span className={`badge ${getRiskColor(item.prediction.risk_level)}`}>
                          {item.prediction.risk_level.toUpperCase()} RISK
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">Student ID:</span> {item.student.student_id}
                        </div>
                        <div>
                          <span className="font-medium">Department:</span> {item.student.department}
                        </div>
                        <div>
                          <span className="font-medium">CGPA:</span> {item.student.cgpa?.toFixed(2)}
                        </div>
                        <div>
                          <span className="font-medium">Attendance:</span> {item.student.attendance_percentage?.toFixed(1)}%
                        </div>
                      </div>

                      {/* Expanded Details */}
                      {selectedStudent?.student?.id === item.student.id && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <h4 className="font-semibold text-gray-900 mb-3">Risk Analysis</h4>
                          
                          {/* Contributing Factors */}
                          {item.prediction.contributing_factors && item.prediction.contributing_factors.length > 0 && (
                            <div className="mb-4">
                              <h5 className="text-sm font-medium text-gray-700 mb-2">Contributing Factors:</h5>
                              <div className="space-y-2">
                                {item.prediction.contributing_factors.map((factor, idx) => (
                                  <div key={idx} className="bg-red-50 border border-red-200 rounded-lg p-3">
                                    <div className="flex items-start gap-2">
                                      <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                                      <div>
                                        <p className="font-medium text-red-900">{factor.factor}</p>
                                        <p className="text-sm text-red-700">{factor.description}</p>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Recommendations */}
                          {item.prediction.recommendations && item.prediction.recommendations.length > 0 && (
                            <div className="mb-4">
                              <h5 className="text-sm font-medium text-gray-700 mb-2">Recommended Actions:</h5>
                              <div className="space-y-2">
                                {item.prediction.recommendations.map((rec, idx) => (
                                  <div key={idx} className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                    <div className="flex items-start gap-2">
                                      <div className={`badge ${rec.priority === 'high' ? 'badge-danger' : 'badge-warning'} text-xs`}>
                                        {rec.priority}
                                      </div>
                                      <div>
                                        <p className="font-medium text-blue-900">{rec.category}</p>
                                        <p className="text-sm text-blue-700">{rec.action}</p>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Contact Information */}
                          <div className="bg-gray-50 rounded-lg p-4">
                            <h5 className="text-sm font-medium text-gray-700 mb-3">Contact Information:</h5>
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-sm">
                                <Mail className="w-4 h-4 text-gray-600" />
                                <a href={`mailto:${item.student.email}`} className="text-blue-600 hover:text-blue-700">
                                  {item.student.email}
                                </a>
                              </div>
                              <button className="btn-primary w-full mt-3">
                                Schedule Intervention Meeting
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
};

export default AtRiskStudents;