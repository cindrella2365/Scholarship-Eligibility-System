"""
DATABASE INITIALIZATION SCRIPT
==============================
This script will:
1. Create all database tables
2. Train ML models
3. Create default users (admin, coordinator, student)
4. Generate sample students
5. Run predictions for all students
6. Create sample notifications

Run this script ONCE before starting the server:
    python init_db.py
"""

from app import app
from extensions import db, bcrypt
from models import User, Student, ScholarshipPrediction, DropoutPrediction, Notification
from ml_service import MLService
import random
from datetime import datetime


def init_database():
    """Initialize the complete database with sample data"""
    
    with app.app_context():
        print("\n" + "="*60)
        print("🔧 INITIALIZING DATABASE")
        print("="*60)
        
        # Step 1: Create tables
        print("\n📋 Step 1/6: Creating database tables...")
        db.drop_all()  # Clear existing data
        db.create_all()
        print("✓ Tables created")
        
        # Step 2: Train ML models
        print("\n🤖 Step 2/6: Training ML models...")
        ml_service = MLService()
        
        scholarship_result = ml_service.train_scholarship_model()
        print(f"✓ Scholarship model trained (Accuracy: {scholarship_result['metrics']['accuracy']:.2%})")
        
        dropout_result = ml_service.train_dropout_model()
        print(f"✓ Dropout model trained (Accuracy: {dropout_result['metrics']['accuracy']:.2%})")
        
        # Step 3: Create default users
        print("\n👥 Step 3/6: Creating default users...")
        
        # Admin user
        admin = User(
            email='admin@university.edu',
            password=bcrypt.generate_password_hash('admin123').decode('utf-8'),
            full_name='System Administrator',
            role='admin'
        )
        db.session.add(admin)
        print("✓ Admin user created")
        
        # Coordinator user
        coordinator = User(
            email='coordinator@university.edu',
            password=bcrypt.generate_password_hash('coord123').decode('utf-8'),
            full_name='Academic Coordinator',
            role='coordinator'
        )
        db.session.add(coordinator)
        print("✓ Coordinator user created")
        
        db.session.commit()
        
        # Step 4: Create sample students
        print("\n👨‍🎓 Step 4/6: Creating sample students...")
        
        departments = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical']
        parental_education = ['none', 'high_school', 'graduate', 'postgraduate']
        
        students = []
        
        for i in range(100):
            # Create user for student
            user = User(
                email=f'student{i+1}@university.edu',
                password=bcrypt.generate_password_hash('student123').decode('utf-8'),
                full_name=f'Student {i+1}',
                role='student'
            )
            db.session.add(user)
            db.session.flush()  # Get user ID
            
            # Create student record
            student = Student(
                user_id=user.id,
                student_id=f'STU{2024000 + i + 1}',
                full_name=f'Student {i+1}',
                email=f'student{i+1}@university.edu',
                department=random.choice(departments),
                year=random.randint(1, 4),
                cgpa=round(random.uniform(5.0, 10.0), 2),
                attendance_percentage=round(random.uniform(55.0, 100.0), 2),
                family_income=random.randint(150000, 1500000),
                previous_backlogs=random.randint(0, 5),
                extracurricular_activities=random.randint(0, 8),
                parental_education=random.choice(parental_education),
                distance_from_home=random.randint(10, 500)
            )
            db.session.add(student)
            students.append(student)
        
        db.session.commit()
        print(f"✓ Created 100 sample students")
        
        # Step 5: Generate predictions
        print("\n🔮 Step 5/6: Generating predictions...")
        
        eligible_count = 0
        high_risk_count = 0
        medium_risk_count = 0
        
        for student in students:
            # Scholarship prediction
            features = {
                'cgpa': student.cgpa,
                'attendance_percentage': student.attendance_percentage,
                'family_income': student.family_income,
                'previous_backlogs': student.previous_backlogs,
                'extracurricular_activities': student.extracurricular_activities,
                'year': student.year
            }
            
            scholarship_result = ml_service.predict_scholarship_eligibility(features)
            
            scholarship_pred = ScholarshipPrediction(
                student_id=student.id,
                is_eligible=scholarship_result['eligible'],
                confidence_score=scholarship_result['confidence'],
                criteria_met=str(scholarship_result['criteria_met']),
                prediction_details=str(scholarship_result['details'])
            )
            db.session.add(scholarship_pred)
            
            if scholarship_result['eligible']:
                eligible_count += 1
            
            # Dropout prediction
            dropout_features = {
                'cgpa': student.cgpa,
                'attendance_percentage': student.attendance_percentage,
                'family_income': student.family_income,
                'previous_backlogs': student.previous_backlogs,
                'extracurricular_activities': student.extracurricular_activities,
                'year': student.year,
                'parental_education': student.parental_education,
                'distance_from_home': student.distance_from_home
            }
            
            dropout_result = ml_service.predict_dropout_risk(dropout_features)
            
            dropout_pred = DropoutPrediction(
                student_id=student.id,
                risk_level=dropout_result['risk_level'],
                risk_score=dropout_result['risk_score'],
                contributing_factors=str(dropout_result['factors']),
                recommendations=str(dropout_result['recommendations'])
            )
            db.session.add(dropout_pred)
            
            if dropout_result['risk_level'] == 'high':
                high_risk_count += 1
            elif dropout_result['risk_level'] == 'medium':
                medium_risk_count += 1
        
        db.session.commit()
        print(f"✓ Generated predictions for all students")
        
        # Step 6: Create sample notifications
        print("\n📬 Step 6/6: Creating notifications...")
        
        notification_count = 0
        for student in students:
            # Get student's predictions
            scholarship_pred = ScholarshipPrediction.query.filter_by(
                student_id=student.id
            ).first()
            
            dropout_pred = DropoutPrediction.query.filter_by(
                student_id=student.id
            ).first()
            
            # Create notifications
            if scholarship_pred and scholarship_pred.is_eligible:
                notification = Notification(
                    student_id=student.id,
                    title='Scholarship Eligibility Confirmed',
                    message='Congratulations! You are eligible for scholarship. Please check your dashboard.',
                    notification_type='scholarship',
                    priority='high'
                )
                db.session.add(notification)
                notification_count += 1
            
            if dropout_pred and dropout_pred.risk_level in ['high', 'medium']:
                notification = Notification(
                    student_id=student.id,
                    title=f"{dropout_pred.risk_level.title()} Dropout Risk Alert",
                    message=f"Your academic profile indicates {dropout_pred.risk_level} dropout risk. Please contact your coordinator for support.",
                    notification_type='alert',
                    priority='high' if dropout_pred.risk_level == 'high' else 'medium'
                )
                db.session.add(notification)
                notification_count += 1
        
        db.session.commit()
        print(f"✓ Created {notification_count} notifications")
        
        # Print Summary
        print("\n" + "="*60)
        print("✅ DATABASE INITIALIZATION COMPLETE")
        print("="*60)
        print(f"\n📊 Summary:")
        print(f"   • Total Students: 100")
        print(f"   • Scholarship Eligible: {eligible_count}")
        print(f"   • High Dropout Risk: {high_risk_count}")
        print(f"   • Medium Dropout Risk: {medium_risk_count}")
        print(f"   • Notifications Created: {notification_count}")
        
        print(f"\n🔐 Login Credentials:")
        print(f"   Admin:")
        print(f"     Email: admin@university.edu")
        print(f"     Password: admin123")
        print(f"\n   Coordinator:")
        print(f"     Email: coordinator@university.edu")
        print(f"     Password: coord123")
        print(f"\n   Students:")
        print(f"     Email: student1@university.edu to student100@university.edu")
        print(f"     Password: student123")
        
        print("\n" + "="*60)
        print("🚀 Ready to start! Run: python app.py")
        print("="*60 + "\n")


if __name__ == '__main__':
    init_database()