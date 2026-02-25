import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { studentAPI } from '../../services/api';
import { User, Mail, Building, Calendar, TrendingUp, BookOpen, Users, MapPin, DollarSign } from 'lucide-react';

const Profile = () => {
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

  const InfoItem = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-3">
      <div className="bg-blue-100 p-2 rounded-lg">
        <Icon className="w-5 h-5 text-blue-600" />
      </div>
      <div className="flex-1">
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-base font-medium text-gray-900">{value || 'N/A'}</p>
      </div>
    </div>
  );

  return (
    <Layout role="student">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Profile</h1>
          <p className="text-gray-600">View and manage your personal information</p>
        </div>

        {/* Profile Card */}
        <div className="card">
          <div className="flex items-center gap-6 mb-6 pb-6 border-b border-gray-200">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
              {student?.full_name?.charAt(0) || 'S'}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{student?.full_name}</h2>
              <p className="text-gray-600">{student?.student_id}</p>
              <p className="text-sm text-gray-500 mt-1">{student?.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <InfoItem
              icon={Building}
              label="Department"
              value={student?.department}
            />
            <InfoItem
              icon={Calendar}
              label="Year of Study"
              value={`Year ${student?.year}`}
            />
            <InfoItem
              icon={Mail}
              label="Email Address"
              value={student?.email}
            />
            <InfoItem
              icon={User}
              label="Student ID"
              value={student?.student_id}
            />
            <InfoItem
              icon={TrendingUp}
              label="CGPA"
              value={student?.cgpa?.toFixed(2)}
            />
            <InfoItem
              icon={BookOpen}
              label="Attendance"
              value={`${student?.attendance_percentage?.toFixed(1)}%`}
            />
          </div>
        </div>

        {/* Academic Information */}
        <div className="card">
          <h3 className="text-xl font-semibold text-gray-900 mb-6">Academic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InfoItem
              icon={TrendingUp}
              label="Current CGPA"
              value={`${student?.cgpa?.toFixed(2)} / 10.0`}
            />
            <InfoItem
              icon={BookOpen}
              label="Attendance Percentage"
              value={`${student?.attendance_percentage?.toFixed(1)}%`}
            />
            <InfoItem
              icon={Users}
              label="Extracurricular Activities"
              value={`${student?.extracurricular_activities || 0} activities`}
            />
            <InfoItem
              icon={BookOpen}
              label="Previous Backlogs"
              value={student?.previous_backlogs || 0}
            />
          </div>
        </div>

        {/* Additional Information */}
        <div className="card">
          <h3 className="text-xl font-semibold text-gray-900 mb-6">Additional Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InfoItem
              icon={DollarSign}
              label="Family Income"
              value={`₹${student?.family_income?.toLocaleString() || '0'} per year`}
            />
            <InfoItem
              icon={MapPin}
              label="Distance from Home"
              value={`${student?.distance_from_home || 0} km`}
            />
            <InfoItem
              icon={Users}
              label="Parental Education"
              value={student?.parental_education?.replace('_', ' ').toUpperCase() || 'N/A'}
            />
            <InfoItem
              icon={Calendar}
              label="Profile Created"
              value={student?.created_at ? new Date(student.created_at).toLocaleDateString() : 'N/A'}
            />
          </div>
        </div>

        {/* Performance Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <h3 className="text-lg font-semibold mb-4">Academic Performance</h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between mb-1">
                  <span>CGPA</span>
                  <span className="font-bold">{student?.cgpa?.toFixed(2)}/10</span>
                </div>
                <div className="w-full bg-blue-400 rounded-full h-2">
                  <div
                    className="bg-white h-2 rounded-full"
                    style={{ width: `${(student?.cgpa / 10) * 100}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span>Attendance</span>
                  <span className="font-bold">{student?.attendance_percentage?.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-blue-400 rounded-full h-2">
                  <div
                    className="bg-white h-2 rounded-full"
                    style={{ width: `${student?.attendance_percentage}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Backlogs</span>
                <span className={`badge ${student?.previous_backlogs === 0 ? 'badge-success' : 'badge-danger'}`}>
                  {student?.previous_backlogs || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Extracurricular</span>
                <span className="badge badge-info">
                  {student?.extracurricular_activities || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Year</span>
                <span className="font-semibold text-gray-900">Year {student?.year}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;