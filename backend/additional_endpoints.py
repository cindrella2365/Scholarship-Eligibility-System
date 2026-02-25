"""
ADDITIONAL API ENDPOINTS
========================
Add these to app.py after the student endpoints

These include:
- Scholarship predictions
- Dropout predictions
- Notifications
- Dashboards
- Analytics
"""

# ============================================================================
# SCHOLARSHIP PREDICTION ENDPOINTS
# (Add these to app.py)
# ============================================================================

@app.route('/api/predictions/scholarship', methods=['POST'])
@role_required(['admin'])
def predict_scholarship_eligibility():
    """
    Predict scholarship eligibility for a student
    
    Request Body:
    {
        "student_id": 1
    }
    
    Returns prediction with eligibility status and confidence score
    """
    try:
        data = request.get_json()
        student_id = data['student_id']
        
        # Get student data
        student = Student.query.get_or_404(student_id)
        
        # Prepare features for ML model
        features = {
            'cgpa': student.cgpa,
            'attendance_percentage': student.attendance_percentage,
            'family_income': student.family_income,
            'previous_backlogs': student.previous_backlogs,
            'extracurricular_activities': student.extracurricular_activities,
            'year': student.year
        }
        
        # Get prediction from ML service
        prediction_result = ml_service.predict_scholarship_eligibility(features)
        
        # Save prediction to database
        new_prediction = ScholarshipPrediction(
            student_id=student_id,
            is_eligible=prediction_result['eligible'],
            confidence_score=prediction_result['confidence'],
            criteria_met=str(prediction_result['criteria_met']),
            prediction_details=str(prediction_result['details'])
        )
        
        db.session.add(new_prediction)
        db.session.commit()
        
        # Create notification for student
        notification = Notification(
            student_id=student_id,
            title='Scholarship Eligibility Update',
            message=f"Your scholarship eligibility has been assessed. Status: {'Eligible' if prediction_result['eligible'] else 'Not Eligible'}",
            notification_type='scholarship'
        )
        db.session.add(notification)
        db.session.commit()
        
        return jsonify({
            'prediction': new_prediction.to_dict(),
            'student': student.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@app.route('/api/predictions/scholarship/batch', methods=['POST'])
@role_required(['admin'])
def predict_scholarship_batch():
    """
    Predict scholarship for multiple students at once
    
    Request Body:
    {
        "student_ids": [1, 2, 3, 4, 5]
    }
    """
    try:
        data = request.get_json()
        student_ids = data.get('student_ids', [])
        
        results = []
        
        for student_id in student_ids:
            student = Student.query.get(student_id)
            if not student:
                continue
            
            features = {
                'cgpa': student.cgpa,
                'attendance_percentage': student.attendance_percentage,
                'family_income': student.family_income,
                'previous_backlogs': student.previous_backlogs,
                'extracurricular_activities': student.extracurricular_activities,
                'year': student.year
            }
            
            prediction_result = ml_service.predict_scholarship_eligibility(features)
            
            new_prediction = ScholarshipPrediction(
                student_id=student_id,
                is_eligible=prediction_result['eligible'],
                confidence_score=prediction_result['confidence'],
                criteria_met=str(prediction_result['criteria_met']),
                prediction_details=str(prediction_result['details'])
            )
            
            db.session.add(new_prediction)
            results.append(new_prediction.to_dict())
        
        db.session.commit()
        
        return jsonify({
            'message': f'Processed {len(results)} predictions',
            'results': results
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@app.route('/api/predictions/scholarship/eligible', methods=['GET'])
@role_required(['admin'])
def get_eligible_students():
    """Get list of scholarship-eligible students"""
    try:
        # Get latest predictions for each student
        from sqlalchemy import func
        
        subquery = db.session.query(
            ScholarshipPrediction.student_id,
            func.max(ScholarshipPrediction.prediction_date).label('max_date')
        ).group_by(ScholarshipPrediction.student_id).subquery()
        
        eligible_predictions = db.session.query(ScholarshipPrediction).join(
            subquery,
            db.and_(
                ScholarshipPrediction.student_id == subquery.c.student_id,
                ScholarshipPrediction.prediction_date == subquery.c.max_date
            )
        ).filter(ScholarshipPrediction.is_eligible == True).all()
        
        results = []
        for pred in eligible_predictions:
            student = Student.query.get(pred.student_id)
            results.append({
                'student': student.to_dict(),
                'prediction': pred.to_dict()
            })
        
        return jsonify({
            'eligible_students': results,
            'total': len(results)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ============================================================================
# DROPOUT PREDICTION ENDPOINTS
# ============================================================================

@app.route('/api/predictions/dropout', methods=['POST'])
@role_required(['admin', 'coordinator'])
def predict_dropout_risk():
    """
    Predict dropout risk for a student
    
    Request Body:
    {
        "student_id": 1
    }
    """
    try:
        data = request.get_json()
        student_id = data['student_id']
        
        student = Student.query.get_or_404(student_id)
        
        # Prepare features
        features = {
            'cgpa': student.cgpa,
            'attendance_percentage': student.attendance_percentage,
            'family_income': student.family_income,
            'previous_backlogs': student.previous_backlogs,
            'extracurricular_activities': student.extracurricular_activities,
            'year': student.year,
            'parental_education': student.parental_education,
            'distance_from_home': student.distance_from_home
        }
        
        # Get prediction
        prediction_result = ml_service.predict_dropout_risk(features)
        
        # Save prediction
        new_prediction = DropoutPrediction(
            student_id=student_id,
            risk_level=prediction_result['risk_level'],
            risk_score=prediction_result['risk_score'],
            contributing_factors=str(prediction_result['factors']),
            recommendations=str(prediction_result['recommendations'])
        )
        
        db.session.add(new_prediction)
        db.session.commit()
        
        # Create notification for high/medium risk
        if prediction_result['risk_level'] in ['high', 'medium']:
            notification = Notification(
                student_id=student_id,
                title=f"{prediction_result['risk_level'].title()} Dropout Risk Alert",
                message=f"Your academic profile indicates {prediction_result['risk_level']} dropout risk. Please contact your coordinator.",
                notification_type='alert',
                priority='high' if prediction_result['risk_level'] == 'high' else 'medium'
            )
            db.session.add(notification)
            db.session.commit()
        
        return jsonify({
            'prediction': new_prediction.to_dict(),
            'student': student.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@app.route('/api/predictions/dropout/high-risk', methods=['GET'])
@role_required(['admin', 'coordinator'])
def get_high_risk_students():
    """Get list of high-risk students"""
    try:
        from sqlalchemy import func
        
        risk_level = request.args.get('risk_level', 'high')
        
        subquery = db.session.query(
            DropoutPrediction.student_id,
            func.max(DropoutPrediction.prediction_date).label('max_date')
        ).group_by(DropoutPrediction.student_id).subquery()
        
        high_risk_predictions = db.session.query(DropoutPrediction).join(
            subquery,
            db.and_(
                DropoutPrediction.student_id == subquery.c.student_id,
                DropoutPrediction.prediction_date == subquery.c.max_date
            )
        ).filter(DropoutPrediction.risk_level == risk_level).all()
        
        results = []
        for pred in high_risk_predictions:
            student = Student.query.get(pred.student_id)
            results.append({
                'student': student.to_dict(),
                'prediction': pred.to_dict()
            })
        
        return jsonify({
            'high_risk_students': results,
            'total': len(results),
            'risk_level': risk_level
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ============================================================================
# NOTIFICATION ENDPOINTS
# ============================================================================

@app.route('/api/notifications/student', methods=['GET'])
@jwt_required()
def get_student_notifications():
    """Get notifications for current student"""
    try:
        claims = get_jwt()
        user_id = claims.get('user_id')
        
        student = Student.query.filter_by(user_id=user_id).first()
        
        if not student:
            return jsonify({'error': 'Student profile not found'}), 404
        
        notifications = Notification.query.filter_by(
            student_id=student.id
        ).order_by(Notification.created_at.desc()).limit(50).all()
        
        return jsonify({
            'notifications': [n.to_dict() for n in notifications],
            'unread_count': sum(1 for n in notifications if not n.is_read)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/notifications/<int:notification_id>/read', methods=['PUT'])
@jwt_required()
def mark_notification_read(notification_id):
    """Mark notification as read"""
    try:
        notification = Notification.query.get_or_404(notification_id)
        notification.is_read = True
        notification.read_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            'message': 'Notification marked as read'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


# ============================================================================
# DASHBOARD ENDPOINTS
# ============================================================================

@app.route('/api/dashboard/admin', methods=['GET'])
@role_required(['admin'])
def get_admin_dashboard():
    """Get statistics for admin dashboard"""
    try:
        from sqlalchemy import func
        
        # Total students
        total_students = Student.query.count()
        
        # Scholarship eligible (latest predictions)
        subquery = db.session.query(
            ScholarshipPrediction.student_id,
            func.max(ScholarshipPrediction.prediction_date).label('max_date')
        ).group_by(ScholarshipPrediction.student_id).subquery()
        
        eligible_count = db.session.query(ScholarshipPrediction).join(
            subquery,
            db.and_(
                ScholarshipPrediction.student_id == subquery.c.student_id,
                ScholarshipPrediction.prediction_date == subquery.c.max_date
            )
        ).filter(ScholarshipPrediction.is_eligible == True).count()
        
        # High risk students
        dropout_subquery = db.session.query(
            DropoutPrediction.student_id,
            func.max(DropoutPrediction.prediction_date).label('max_date')
        ).group_by(DropoutPrediction.student_id).subquery()
        
        high_risk_count = db.session.query(DropoutPrediction).join(
            dropout_subquery,
            db.and_(
                DropoutPrediction.student_id == dropout_subquery.c.student_id,
                DropoutPrediction.prediction_date == dropout_subquery.c.max_date
            )
        ).filter(DropoutPrediction.risk_level == 'high').count()
        
        medium_risk_count = db.session.query(DropoutPrediction).join(
            dropout_subquery,
            db.and_(
                DropoutPrediction.student_id == dropout_subquery.c.student_id,
                DropoutPrediction.prediction_date == dropout_subquery.c.max_date
            )
        ).filter(DropoutPrediction.risk_level == 'medium').count()
        
        # Department distribution
        dept_distribution = db.session.query(
            Student.department,
            func.count(Student.id).label('count')
        ).group_by(Student.department).all()
        
        # Year distribution
        year_distribution = db.session.query(
            Student.year,
            func.count(Student.id).label('count')
        ).group_by(Student.year).order_by(Student.year).all()
        
        # Average CGPA and attendance
        avg_cgpa = db.session.query(func.avg(Student.cgpa)).scalar() or 0
        avg_attendance = db.session.query(func.avg(Student.attendance_percentage)).scalar() or 0
        
        # Recent predictions
        recent_scholarship = ScholarshipPrediction.query.order_by(
            ScholarshipPrediction.prediction_date.desc()
        ).limit(10).all()
        
        recent_dropout = DropoutPrediction.query.order_by(
            DropoutPrediction.prediction_date.desc()
        ).limit(10).all()
        
        return jsonify({
            'overview': {
                'total_students': total_students,
                'scholarship_eligible': eligible_count,
                'high_risk_students': high_risk_count,
                'medium_risk_students': medium_risk_count,
                'average_cgpa': round(avg_cgpa, 2),
                'average_attendance': round(avg_attendance, 2)
            },
            'department_distribution': [
                {'department': dept, 'count': count}
                for dept, count in dept_distribution
            ],
            'year_distribution': [
                {'year': year, 'count': count}
                for year, count in year_distribution
            ],
            'recent_scholarship_predictions': [p.to_dict() for p in recent_scholarship],
            'recent_dropout_predictions': [p.to_dict() for p in recent_dropout]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500