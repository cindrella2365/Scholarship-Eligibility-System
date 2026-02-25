import React from 'react';
import Layout from '../../components/Layout';
import { Users, Search, Filter } from 'lucide-react';

const StudentList = () => {
  return (
    <Layout role="admin">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Student Management</h1>
            <p className="text-gray-600">View and manage all student records</p>
          </div>
          <button className="btn-primary">Add Student</button>
        </div>

        <div className="card">
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search students..."
                className="input-field"
              />
            </div>
            <select className="input-field w-48">
              <option>All Departments</option>
              <option>Computer Science</option>
              <option>Electronics</option>
              <option>Mechanical</option>
            </select>
            <select className="input-field w-32">
              <option>All Years</option>
              <option>Year 1</option>
              <option>Year 2</option>
              <option>Year 3</option>
              <option>Year 4</option>
            </select>
          </div>

          <p className="text-center text-gray-500 py-8">Student list will be displayed here</p>
        </div>
      </div>
    </Layout>
  );
};

export default StudentList;