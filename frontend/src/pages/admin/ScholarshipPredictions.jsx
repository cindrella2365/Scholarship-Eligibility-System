import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { scholarshipAPI, studentAPI } from '../../services/api';
import { Award, Search, CheckCircle, XCircle, TrendingUp } from 'lucide-react';

const ScholarshipPredictions = () => {
  const [students, setStudents] = useState([]);
  const [eligibleStudents, setEligibleStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [predicting, setPredicting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudents, setSelectedStudents] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [studentsRes, eligibleRes] = await Promise.all([
        studentAPI.getAll(),
        scholarshipAPI.getEligible()
      ]);
      setStudents(studentsRes.data.students || []);
      setEligibleStudents(eligibleRes.data.eligible_students || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePredictAll = async () => {
    setPredicting(true);
    try {
      const studentIds = students.map(s => s.id);
      await scholarshipAPI.predictBatch(studentIds);
      await fetchData();
      alert('Predictions completed for all students!');
    } catch (error) {
      console.error('Error predicting:', error);
      alert('Error running predictions');
    } finally {
      setPredicting(false);
    }
  };

  const handlePredictSelected = async () => {
    if (selectedStudents.length === 0) {
      alert('Please select students first');
      return;
    }
    setPredicting(true);
    try {
      await scholarshipAPI.predictBatch(selectedStudents);
      await fetchData();
      setSelectedStudents([]);
      alert(`Predictions completed for ${selectedStudents.length} students!`);
    } catch (error) {
      console.error('Error predicting:', error);
      alert('Error running predictions');
    } finally {
      setPredicting(false);
    }
  };

  const toggleStudent = (studentId) => {
    setSelectedStudents(prev =>
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const filteredEligible = eligibleStudents.filter(item =>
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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Scholarship Predictions</h1>
            <p className="text-gray-600">AI-powered scholarship eligibility predictions</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handlePredictSelected}
              disabled={predicting || selectedStudents.length === 0}
              className="btn-secondary"
            >
              {predicting ? 'Predicting...' : `Predict Selected (${selectedStudents.length})`}
            </button>
            <button
              onClick={handlePredictAll}
              disabled={predicting}
              className="btn-primary"
            >
              {predicting ? 'Predicting...' : 'Run All Predictions'}
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 mb-1">Total Students</p>
                <h3 className="text-3xl font-bold">{students.length}</h3>
              </div>
              <Award className="w-12 h-12 text-blue-200" />
            </div>
          </div>

          <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 mb-1">Eligible</p>
                <h3 className="text-3xl font-bold">{eligibleStudents.length}</h3>
              </div>
              <CheckCircle className="w-12 h-12 text-green-200" />
            </div>
          </div>

          <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 mb-1">Eligibility Rate</p>
                <h3 className="text-3xl font-bold">
                  {students.length > 0 ? Math.round((eligibleStudents.length / students.length) * 100) : 0}%
                </h3>
              </div>
              <TrendingUp className="w-12 h-12 text-purple-200" />
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="card">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
        </div>

        {/* Eligible Students Table */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Eligible Students</h2>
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
                    Confidence
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredEligible.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                      No eligible students found
                    </td>
                  </tr>
                ) : (
                  filteredEligible.map((item) => (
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
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {(item.prediction.confidence_score * 100).toFixed(1)}%
                      </td>
                      <td className="px-6 py-4">
                        <span className="badge badge-success">
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Eligible
                        </span>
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

export default ScholarshipPredictions;