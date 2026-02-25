"""
DATABASE MODELS
===============
This file defines the structure of our database tables.
Each class represents a table in the database.

Tables we need:
1. User - For authentication (admin, student, coordinator)
2. Student - Student information and academic data
3. ScholarshipPrediction - ML predictions for scholarship eligibility
4. DropoutPrediction - ML predictions for dropout risk
5. Notification - Messages for students
"""

from datetime import datetime
from extensions import db
import json

# Initialize SQLAlchemy (this will be connected to Flask app later)



class User(db.Model):
    """
    User Table - Stores login credentials and role information
    
    Roles:
    - admin: Full system access
    - student: Can view their own data
    - coordinator: Can monitor at-risk students
    """
    __tablename__ = 'users'
    
    # Primary key - unique identifier for each user
    id = db.Column(db.Integer, primary_key=True)
    
    # User credentials
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password = db.Column(db.String(255), nullable=False)  # Will be hashed
    full_name = db.Column(db.String(100), nullable=False)
    
    # Role: 'admin', 'student', or 'coordinator'
    role = db.Column(db.String(20), nullable=False)
    
    # Account status
    is_active = db.Column(db.Boolean, default=True)
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    last_login = db.Column(db.DateTime)
    
    # Relationship: One user can be linked to one student profile
    student = db.relationship('Student', backref='user', uselist=False, cascade='all, delete-orphan')
    
    def to_dict(self):
        """Convert user object to dictionary for API responses"""
        return {
            'id': self.id,
            'email': self.email,
            'full_name': self.full_name,
            'role': self.role,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'last_login': self.last_login.isoformat() if self.last_login else None
        }


class Student(db.Model):
    """
    Student Table - Stores all student information
    
    This includes:
    - Personal information (name, email, department)
    - Academic data (CGPA, attendance, backlogs)
    - Socio-economic data (family income, parental education)
    
    This data is used by ML models to make predictions
    """
    __tablename__ = 'students'
    
    id = db.Column(db.Integer, primary_key=True)
    
    # Link to User table (optional - some students may not have login accounts)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    
    # Student identification
    student_id = db.Column(db.String(50), unique=True, nullable=False, index=True)
    full_name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), nullable=False)
    
    # Academic information
    department = db.Column(db.String(100), nullable=False)
    year = db.Column(db.Integer, nullable=False)  # 1, 2, 3, or 4
    
    # Performance metrics (used for ML predictions)
    cgpa = db.Column(db.Float, default=0.0)  # 0.0 to 10.0
    attendance_percentage = db.Column(db.Float, default=0.0)  # 0.0 to 100.0
    previous_backlogs = db.Column(db.Integer, default=0)  # Number of failed subjects
    extracurricular_activities = db.Column(db.Integer, default=0)  # Number of activities
    
    # Socio-economic information (also used for predictions)
    family_income = db.Column(db.Integer, default=0)  # Annual family income in rupees
    parental_education = db.Column(db.String(50))  # 'none', 'high_school', 'graduate', 'postgraduate'
    distance_from_home = db.Column(db.Integer, default=0)  # Distance in kilometers
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships: One student can have many predictions and notifications
    scholarship_predictions = db.relationship('ScholarshipPrediction', backref='student', cascade='all, delete-orphan')
    dropout_predictions = db.relationship('DropoutPrediction', backref='student', cascade='all, delete-orphan')
    notifications = db.relationship('Notification', backref='student', cascade='all, delete-orphan')
    
    def to_dict(self):
        """Convert student object to dictionary"""
        return {
            'id': self.id,
            'user_id': self.user_id,
            'student_id': self.student_id,
            'full_name': self.full_name,
            'email': self.email,
            'department': self.department,
            'year': self.year,
            'cgpa': self.cgpa,
            'attendance_percentage': self.attendance_percentage,
            'previous_backlogs': self.previous_backlogs,
            'extracurricular_activities': self.extracurricular_activities,
            'family_income': self.family_income,
            'parental_education': self.parental_education,
            'distance_from_home': self.distance_from_home,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }


class ScholarshipPrediction(db.Model):
    """
    Scholarship Prediction Table
    
    Stores the results of ML predictions for scholarship eligibility.
    Each prediction includes:
    - Whether the student is eligible (True/False)
    - Confidence score (0.0 to 1.0)
    - Which criteria were met
    - Detailed analysis
    """
    __tablename__ = 'scholarship_predictions'
    
    id = db.Column(db.Integer, primary_key=True)
    
    # Link to Student
    student_id = db.Column(db.Integer, db.ForeignKey('students.id'), nullable=False)
    
    # Prediction results
    is_eligible = db.Column(db.Boolean, nullable=False)  # True if eligible
    confidence_score = db.Column(db.Float, nullable=False)  # 0.0 to 1.0 (ML model confidence)
    
    # Detailed information (stored as JSON strings)
    criteria_met = db.Column(db.Text)  # Which scholarship criteria were met
    prediction_details = db.Column(db.Text)  # Additional analysis
    
    # Metadata
    prediction_date = db.Column(db.DateTime, default=datetime.utcnow)
    model_version = db.Column(db.String(20), default='1.0')
    
    def to_dict(self):
        """Convert prediction to dictionary"""
        return {
            'id': self.id,
            'student_id': self.student_id,
            'is_eligible': self.is_eligible,
            'confidence_score': round(self.confidence_score, 4),
            'criteria_met': json.loads(self.criteria_met) if self.criteria_met else {},
            'prediction_details': json.loads(self.prediction_details) if self.prediction_details else {},
            'prediction_date': self.prediction_date.isoformat() if self.prediction_date else None,
            'model_version': self.model_version
        }


class DropoutPrediction(db.Model):
    """
    Dropout Prediction Table
    
    Stores ML predictions for student dropout risk.
    Risk levels: low, medium, high
    
    Also includes:
    - Contributing factors (why the student is at risk)
    - Recommendations (what can be done to help)
    """
    __tablename__ = 'dropout_predictions'
    
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id'), nullable=False)
    
    # Prediction results
    risk_level = db.Column(db.String(20), nullable=False)  # 'low', 'medium', 'high'
    risk_score = db.Column(db.Float, nullable=False)  # 0.0 to 1.0
    
    # Analysis (stored as JSON strings)
    contributing_factors = db.Column(db.Text)  # Why student is at risk
    recommendations = db.Column(db.Text)  # What to do to help
    
    # Metadata
    prediction_date = db.Column(db.DateTime, default=datetime.utcnow)
    model_version = db.Column(db.String(20), default='1.0')
    
    def to_dict(self):
        """Convert prediction to dictionary"""
        return {
            'id': self.id,
            'student_id': self.student_id,
            'risk_level': self.risk_level,
            'risk_score': round(self.risk_score, 4),
            'contributing_factors': json.loads(self.contributing_factors) if self.contributing_factors else [],
            'recommendations': json.loads(self.recommendations) if self.recommendations else [],
            'prediction_date': self.prediction_date.isoformat() if self.prediction_date else None,
            'model_version': self.model_version
        }


class Notification(db.Model):
    """
    Notification Table
    
    Stores messages/alerts for students.
    Types: scholarship, alert, general, support
    Priority: low, medium, high
    """
    __tablename__ = 'notifications'
    
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id'), nullable=False)
    
    # Notification content
    title = db.Column(db.String(200), nullable=False)
    message = db.Column(db.Text, nullable=False)
    notification_type = db.Column(db.String(50))  # 'scholarship', 'alert', 'general', 'support'
    priority = db.Column(db.String(20), default='medium')  # 'low', 'medium', 'high'
    
    # Status tracking
    is_read = db.Column(db.Boolean, default=False)
    read_at = db.Column(db.DateTime)
    
    # Timestamp
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        """Convert notification to dictionary"""
        return {
            'id': self.id,
            'student_id': self.student_id,
            'title': self.title,
            'message': self.message,
            'notification_type': self.notification_type,
            'priority': self.priority,
            'is_read': self.is_read,
            'read_at': self.read_at.isoformat() if self.read_at else None,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }