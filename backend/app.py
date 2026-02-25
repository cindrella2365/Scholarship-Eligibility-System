"""
MAIN FLASK APPLICATION
======================
This is the heart of our backend. It provides REST API endpoints for:

1. Authentication (login, register, verify)
2. Student Management (CRUD operations)
3. Predictions (scholarship and dropout)
4. Notifications
5. Dashboards and Analytics

The API follows RESTful principles:
- GET: Retrieve data
- POST: Create new data
- PUT: Update existing data
- DELETE: Remove data
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_jwt_extended import (
    JWTManager, create_access_token, jwt_required,
    get_jwt_identity, get_jwt
)
from datetime import datetime, timedelta
from functools import wraps

# ============================================================================
# FLASK APP INITIALIZATION
# ============================================================================

app = Flask(__name__)
CORS(app)  # Enable Cross-Origin Resource Sharing (for frontend communication)

# Configuration
app.config['SECRET_KEY'] = 'your-secret-key-change-in-production'
app.config['JWT_SECRET_KEY'] = 'jwt-secret-key-change-in-production'
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=24)  # Tokens last 24 hours
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///scholarship_system.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

from extensions import db, bcrypt, jwt

db.init_app(app)
bcrypt.init_app(app)
jwt.init_app(app)
  # For JWT tokens

# Import models and services
from models import User, Student, ScholarshipPrediction, DropoutPrediction, Notification
from ml_service import MLService

# Initialize services
ml_service = MLService()


# ============================================================================
# ROLE-BASED ACCESS CONTROL DECORATOR
# ============================================================================

def role_required(allowed_roles):
    """
    Decorator to restrict access to certain roles
    
    Usage:
    @role_required(['admin'])
    def admin_only_function():
        ...
    """
    def decorator(fn):
        @wraps(fn)
        @jwt_required()
        def wrapper(*args, **kwargs):
            claims = get_jwt()
            user_role = claims.get('role')
            
            if user_role not in allowed_roles:
                return jsonify({'error': 'Access forbidden'}), 403
            
            return fn(*args, **kwargs)
        return wrapper
    return decorator


# ============================================================================
# AUTHENTICATION ENDPOINTS
# ============================================================================

@app.route('/api/auth/register', methods=['POST'])
def register():
    """
    Register a new user
    
    Request Body:
    {
        "email": "user@example.com",
        "password": "password123",
        "full_name": "John Doe",
        "role": "student"
    }
    
    Returns:
    {
        "message": "User registered successfully",
        "user_id": 1
    }
    """
    try:
        data = request.get_json()
        
        # Check if user already exists
        if User.query.filter_by(email=data['email']).first():
            return jsonify({'error': 'Email already registered'}), 400
        
        # Hash the password (NEVER store plain text passwords!)
        hashed_password = bcrypt.generate_password_hash(data['password']).decode('utf-8')
        
        # Create new user
        new_user = User(
            email=data['email'],
            password=hashed_password,
            full_name=data['full_name'],
            role=data.get('role', 'student')  # Default to student if not specified
        )
        
        db.session.add(new_user)
        db.session.commit()
        
        return jsonify({
            'message': 'User registered successfully',
            'user_id': new_user.id
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@app.route('/api/auth/login', methods=['POST'])
def login():
    """
    User login - Returns JWT token
    
    Request Body:
    {
        "email": "user@example.com",
        "password": "password123"
    }
    
    Returns:
    {
        "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
        "user": {
            "id": 1,
            "email": "user@example.com",
            "full_name": "John Doe",
            "role": "student"
        }
    }
    """
    try:
        data = request.get_json()
        
        # Find user by email
        user = User.query.filter_by(email=data['email']).first()
        
        # Verify password
        if not user or not bcrypt.check_password_hash(user.password, data['password']):
            return jsonify({'error': 'Invalid credentials'}), 401
        
        # Create JWT token with user information
        additional_claims = {
            'role': user.role,
            'user_id': user.id,
            'full_name': user.full_name
        }
        access_token = create_access_token(
            identity=user.email,
            additional_claims=additional_claims
        )
        
        # Update last login time
        user.last_login = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'access_token': access_token,
            'user': {
                'id': user.id,
                'email': user.email,
                'full_name': user.full_name,
                'role': user.role
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/auth/verify', methods=['GET'])
@jwt_required()
def verify_token():
    """
    Verify if JWT token is valid
    
    Headers: Authorization: Bearer <token>
    
    Returns:
    {
        "valid": true,
        "user": {
            "email": "user@example.com",
            "role": "student"
        }
    }
    """
    try:
        current_user = get_jwt_identity()
        claims = get_jwt()
        
        return jsonify({
            'valid': True,
            'user': {
                'email': current_user,
                'role': claims.get('role'),
                'full_name': claims.get('full_name')
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 401


# ============================================================================
# STUDENT ENDPOINTS
# ============================================================================

@app.route('/api/students', methods=['POST'])
@role_required(['admin', 'coordinator'])
def create_student():
    """
    Create a new student record
    Only admin and coordinator can create students
    
    Request Body:
    {
        "student_id": "STU2024001",
        "full_name": "John Doe",
        "email": "john@university.edu",
        "department": "Computer Science",
        "year": 2,
        "cgpa": 8.5,
        "attendance_percentage": 85.0,
        "family_income": 400000,
        "previous_backlogs": 0,
        "extracurricular_activities": 3,
        "parental_education": "graduate",
        "distance_from_home": 50
    }
    """
    try:
        data = request.get_json()
        
        new_student = Student(
            user_id=data.get('user_id'),
            student_id=data['student_id'],
            full_name=data['full_name'],
            email=data['email'],
            department=data['department'],
            year=data['year'],
            cgpa=data.get('cgpa', 0.0),
            attendance_percentage=data.get('attendance_percentage', 0.0),
            family_income=data.get('family_income', 0),
            previous_backlogs=data.get('previous_backlogs', 0),
            extracurricular_activities=data.get('extracurricular_activities', 0),
            parental_education=data.get('parental_education', 'unknown'),
            distance_from_home=data.get('distance_from_home', 0)
        )
        
        db.session.add(new_student)
        db.session.commit()
        
        return jsonify({
            'message': 'Student created successfully',
            'student_id': new_student.id
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@app.route('/api/students', methods=['GET'])
@role_required(['admin', 'coordinator'])
def get_all_students():
    """
    Get all students with optional filters
    
    Query Parameters:
    - department: Filter by department
    - year: Filter by year
    - search: Search by name or student ID
    
    Example: /api/students?department=Computer Science&year=2
    """
    try:
        # Get query parameters
        department = request.args.get('department')
        year = request.args.get('year')
        search = request.args.get('search')
        
        # Start with all students
        query = Student.query
        
        # Apply filters
        if department:
            query = query.filter_by(department=department)
        if year:
            query = query.filter_by(year=int(year))
        if search:
            query = query.filter(
                (Student.full_name.ilike(f'%{search}%')) |
                (Student.student_id.ilike(f'%{search}%'))
            )
        
        students = query.all()
        
        return jsonify({
            'students': [student.to_dict() for student in students],
            'total': len(students)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/students/<int:student_id>', methods=['GET'])
@jwt_required()
def get_student(student_id):
    """
    Get specific student details
    Any authenticated user can view student details
    """
    try:
        student = Student.query.get_or_404(student_id)
        
        return jsonify({
            'student': student.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/students/<int:student_id>', methods=['PUT'])
@role_required(['admin', 'coordinator'])
def update_student(student_id):
    """
    Update student information
    Only admin and coordinator can update
    """
    try:
        student = Student.query.get_or_404(student_id)
        data = request.get_json()
        
        # Update fields that are provided
        for key, value in data.items():
            if hasattr(student, key) and key != 'id':
                setattr(student, key, value)
        
        student.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'message': 'Student updated successfully',
            'student': student.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@app.route('/api/students/profile', methods=['GET'])
@jwt_required()
def get_student_profile():
    """
    Get current logged-in student's profile
    Students can only view their own profile
    
    Returns student info along with latest predictions
    """
    try:
        claims = get_jwt()
        user_id = claims.get('user_id')
        
        # Find student linked to this user
        student = Student.query.filter_by(user_id=user_id).first()
        
        if not student:
            return jsonify({'error': 'Student profile not found'}), 404
        
        # Get latest scholarship prediction
        scholarship_pred = ScholarshipPrediction.query.filter_by(
            student_id=student.id
        ).order_by(ScholarshipPrediction.prediction_date.desc()).first()
        
        # Get latest dropout prediction
        dropout_pred = DropoutPrediction.query.filter_by(
            student_id=student.id
        ).order_by(DropoutPrediction.prediction_date.desc()).first()
        
        return jsonify({
            'student': student.to_dict(),
            'scholarship_prediction': scholarship_pred.to_dict() if scholarship_pred else None,
            'dropout_prediction': dropout_pred.to_dict() if dropout_pred else None
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ============================================================================
# HEALTH CHECK
# ============================================================================

@app.route('/api/health', methods=['GET'])
def health_check():
    """
    Check if API is running
    
    Returns:
    {
        "status": "healthy",
        "timestamp": "2024-01-15T10:30:00",
        "version": "1.0.0"
    }
    """
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.utcnow().isoformat(),
        'version': '1.0.0'
    }), 200


# ============================================================================
# ERROR HANDLERS
# ============================================================================

@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({'error': 'Resource not found'}), 404


@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    db.session.rollback()
    return jsonify({'error': 'Internal server error'}), 500


@jwt.expired_token_loader
def expired_token_callback(jwt_header, jwt_payload):
    """Handle expired tokens"""
    return jsonify({'error': 'Token has expired'}), 401


@jwt.invalid_token_loader
def invalid_token_callback(error):
    """Handle invalid tokens"""
    return jsonify({'error': 'Invalid token'}), 401


@jwt.unauthorized_loader
def unauthorized_callback(error):
    """Handle missing tokens"""
    return jsonify({'error': 'Missing authorization token'}), 401


# ============================================================================
# MAIN - START SERVER
# ============================================================================

if __name__ == '__main__':
    # Create tables if they don't exist
    with app.app_context():
        db.create_all()
    
    # Start Flask development server
    print("\n" + "="*60)
    print("🚀 Starting Flask Server")
    print("="*60)
    print("📍 URL: http://localhost:5000")
    print("📊 API Docs: See API_DOCUMENTATION.md")
    print("="*60 + "\n")
    
    app.run(debug=True, host='0.0.0.0', port=5000)