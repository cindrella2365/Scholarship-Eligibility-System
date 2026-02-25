/**
 * HOME PAGE / LANDING PAGE
 * =========================
 * This is the landing page that users see before logging in
 * Shows system features and provides login button
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Award, AlertTriangle, BarChart3, Shield, Zap } from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Award,
      title: 'Scholarship Prediction',
      description: 'AI-powered predictions for scholarship eligibility based on academic performance and criteria',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      icon: AlertTriangle,
      title: 'Dropout Risk Analysis',
      description: 'Early identification of at-risk students with personalized intervention recommendations',
      color: 'text-red-600',
      bgColor: 'bg-red-100'
    },
    {
      icon: BarChart3,
      title: 'Analytics & Reports',
      description: 'Comprehensive dashboards with visual analytics and detailed reporting capabilities',
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      icon: Shield,
      title: 'Secure & Private',
      description: 'Role-based access control with JWT authentication ensuring data security',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      icon: Zap,
      title: 'Real-time Predictions',
      description: 'Instant ML predictions using Random Forest models with 85%+ accuracy',
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100'
    },
    {
      icon: GraduationCap,
      title: 'Student Success',
      description: 'Helping institutions improve student retention and ensure fair scholarship allocation',
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Navigation Bar */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="bg-primary-600 p-2 rounded-lg">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">ScholarPredict</h1>
                <p className="text-xs text-gray-500">AI-Powered Student Success</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/login')}
              className="btn-primary"
            >
              Sign In
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            AI-Driven Scholarship Eligibility &<br />
            Student Dropout Risk Prediction
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Empowering educational institutions with machine learning to predict scholarship eligibility 
            and identify at-risk students for timely interventions.
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => navigate('/login')}
              className="bg-primary-600 text-white px-8 py-3 rounded-lg hover:bg-primary-700 transition-colors font-medium text-lg"
            >
              Get Started
            </button>
            <button
              onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}
              className="bg-white text-primary-600 px-8 py-3 rounded-lg border-2 border-primary-600 hover:bg-primary-50 transition-colors font-medium text-lg"
            >
              Learn More
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="text-4xl font-bold text-primary-600 mb-2">87%</div>
            <div className="text-gray-600">Scholarship Model Accuracy</div>
          </div>
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="text-4xl font-bold text-primary-600 mb-2">82%</div>
            <div className="text-gray-600">Dropout Model Accuracy</div>
          </div>
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="text-4xl font-bold text-primary-600 mb-2">100%</div>
            <div className="text-gray-600">Data Security</div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Powerful Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition-shadow">
                <div className={`${feature.bgColor} w-12 h-12 rounded-lg flex items-center justify-center mb-4`}>
                  <feature.icon className={`w-6 h-6 ${feature.color}`} />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* How It Works */}
        <div className="bg-white rounded-2xl shadow-xl p-12 mb-20">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary-600">1</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Data Collection</h3>
              <p className="text-gray-600">
                Student academic, attendance, and socio-economic data is collected securely
              </p>
            </div>
            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary-600">2</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">AI Analysis</h3>
              <p className="text-gray-600">
                Random Forest ML models analyze data and generate predictions
              </p>
            </div>
            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary-600">3</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">Actionable Insights</h3>
              <p className="text-gray-600">
                Recommendations and alerts enable timely interventions
              </p>
            </div>
          </div>
        </div>

        {/* User Roles */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Three Powerful Dashboards
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-lg shadow-xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-4">Admin</h3>
              <ul className="space-y-2">
                <li>✓ System-wide analytics</li>
                <li>✓ Student management</li>
                <li>✓ Run predictions</li>
                <li>✓ Generate reports</li>
                <li>✓ View all data</li>
              </ul>
            </div>
            <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg shadow-xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-4">Student</h3>
              <ul className="space-y-2">
                <li>✓ Personal dashboard</li>
                <li>✓ Scholarship status</li>
                <li>✓ Risk assessment</li>
                <li>✓ Recommendations</li>
                <li>✓ Notifications</li>
              </ul>
            </div>
            <div className="bg-gradient-to-br from-green-500 to-green-700 rounded-lg shadow-xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-4">Coordinator</h3>
              <ul className="space-y-2">
                <li>✓ Monitor at-risk students</li>
                <li>✓ Intervention alerts</li>
                <li>✓ Performance trends</li>
                <li>✓ Support recommendations</li>
                <li>✓ Track progress</li>
              </ul>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-gradient-to-r from-primary-600 to-purple-600 rounded-2xl shadow-2xl p-12 text-center text-white">
          <h2 className="text-4xl font-bold mb-4">
            Ready to Transform Student Success?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join educational institutions using AI to improve student outcomes
          </p>
          <button
            onClick={() => navigate('/login')}
            className="bg-white text-primary-600 px-12 py-4 rounded-lg hover:bg-gray-100 transition-colors font-bold text-lg shadow-lg"
          >
            Sign In to Get Started
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <GraduationCap className="w-6 h-6" />
                <span className="font-bold text-lg">ScholarPredict</span>
              </div>
              <p className="text-gray-400">
                AI-powered student success platform for educational institutions
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="/login" className="hover:text-white transition-colors">Sign In</a></li>
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li>Email: support@scholarpredict.edu</li>
                <li>Phone: +1 (555) 123-4567</li>
                <li>Hours: 9 AM - 5 PM EST</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>&copy; 2024 ScholarPredict. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;