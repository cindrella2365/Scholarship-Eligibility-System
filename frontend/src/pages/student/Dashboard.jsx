import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { studentAPI } from '../../services/api';
import {
  Award,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  TrendingUp,
  BookOpen,
  Calendar
} from 'lucide-react';

const StudentDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await studentAPI.getProfile();
      setProfile(response.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout role="student">
        <div className="flex items-center justify-center min-h-96">
          <div className="spinner"></div>
        </div>
      </Layout>
    );
  }

  const student = profile?.student;
  const scholarship = profile?.scholarship_prediction;
  const dropout = profile?.dropout_prediction;

  const getRiskColor = (level) => {
    const colors = {
      low: 'text-green-600 bg-green-100',
      medium: 'text-yellow-600 bg-yellow-100',
      high: 'text-red-600 bg-red-100'
    };
    return colors[level] || colors.low;
  };

  const getRiskIcon = (level) => {
    const icons = {
      low: CheckCircle2,
      medium: AlertTriangle,
      high: XCircle
    };
    const Icon = icons[level] || CheckCircle2;
    return <Icon className="w-16 h-16" />;
  };

  return (
    <Layout role="student">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome, {student?.full_name}!
          </h1>
          <p className="text-gray-600">Here's your academic overview</p>
        </div>

        {/* Profile Summary */}
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Student ID</p>
              <p className="text-lg font-semibold text-gray-900">{student?.student_id}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Department</p>
              <p className="text-lg font-semibold text-gray-900">{student?.department}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Year</p>
              <p className="text-lg font-semibold text-gray-900">Year {student?.year}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Email</p>
              <p className="text-lg font-semibold text-gray-900 truncate">{student?.email}</p>
            </div>
          </div>
        </div>

        {/* Academic Performance */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-blue-100 p-2 rounded-lg">
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">CGPA</p>
                <p className="text-2xl font-bold text-gray-900">{student?.cgpa?.toFixed(2)}</p>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full"
                style={{ width: `${(student?.cgpa / 10) * 100}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">Out of 10.0</p>
          </div>

          <div className="card">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-green-100 p-2 rounded-lg">
                <Calendar className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Attendance</p>
                <p className="text-2xl font-bold text-gray-900">
                  {student?.attendance_percentage?.toFixed(1)}%
                </p>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-600 h-2 rounded-full"
                style={{ width: `${student?.attendance_percentage}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">Attendance rate</p>
          </div>

          <div className="card">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-purple-100 p-2 rounded-lg">
                <BookOpen className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Backlogs</p>
                <p className="text-2xl font-bold text-gray-900">{student?.previous_backlogs || 0}</p>
              </div>
            </div>
            <p className="text-xs text-gray-500">Pending backlogs</p>
          </div>
        </div>

        {/* Scholarship Status */}
        <div className="card">
          <div className="flex items-start gap-4">
            <div className={`p-4 rounded-lg ${scholarship?.is_eligible ? 'bg-green-100' : 'bg-red-100'}`}>
              <Award className={`w-12 h-12 ${scholarship?.is_eligible ? 'text-green-600' : 'text-red-600'}`} />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900 mb-2">Scholarship Eligibility</h3>
              <div className="mb-4">
                <span className={`badge text-lg ${scholarship?.is_eligible ? 'badge-success' : 'badge-danger'}`}>
                  {scholarship?.is_eligible ? 'Eligible' : 'Not Eligible'}
                </span>
                <span className="ml-3 text-sm text-gray-600">
                  Confidence: {(scholarship?.confidence_score * 100).toFixed(1)}%
                </span>
              </div>

              {scholarship?.is_eligible && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-sm font-medium text-green-800 mb-2">
                    🎉 Congratulations! You meet the scholarship criteria.
                  </p>
                  <p className="text-sm text-green-700">
                    Please contact the scholarship office for further procedures.
                  </p>
                </div>
              )}

              {!scholarship?.is_eligible && scholarship?.prediction_details?.recommendations?.length > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-sm font-medium text-yellow-800 mb-2">
                    Recommendations to improve eligibility:
                  </p>
                  <ul className="list-disc list-inside space-y-1">
                    {scholarship.prediction_details.recommendations.map((rec, idx) => (
                      <li key={idx} className="text-sm text-yellow-700">{rec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Dropout Risk */}
        <div className="card">
          <div className="flex items-start gap-4">
            <div className={`p-4 rounded-lg ${getRiskColor(dropout?.risk_level)}`}>
              {getRiskIcon(dropout?.risk_level)}
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900 mb-2">Academic Risk Assessment</h3>
              <div className="mb-4">
                <span className={`badge text-lg ${getRiskColor(dropout?.risk_level)}`}>
                  {dropout?.risk_level?.toUpperCase()} RISK
                </span>
                <span className="ml-3 text-sm text-gray-600">
                  Risk Score: {(dropout?.risk_score * 100).toFixed(1)}%
                </span>
              </div>

              {dropout?.risk_level === 'low' && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-sm font-medium text-green-800">
                    ✅ Great job! Your academic performance is on track.
                  </p>
                </div>
              )}

              {dropout?.risk_level !== 'low' && dropout?.contributing_factors?.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                  <p className="text-sm font-medium text-red-800 mb-2">Contributing Factors:</p>
                  <ul className="space-y-2">
                    {dropout.contributing_factors.map((factor, idx) => (
                      <li key={idx} className="text-sm">
                        <span className="font-medium text-red-700">{factor.factor}</span>
                        <p className="text-red-600">{factor.description}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {dropout?.recommendations?.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm font-medium text-blue-800 mb-2">Recommendations:</p>
                  <ul className="space-y-2">
                    {dropout.recommendations.map((rec, idx) => (
                      <li key={idx} className="text-sm">
                        <span className="font-medium text-blue-700">{rec.category}</span>
                        <p className="text-blue-600">{rec.action}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default StudentDashboard;