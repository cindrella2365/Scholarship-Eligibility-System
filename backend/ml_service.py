"""
MACHINE LEARNING SERVICE
========================
This file contains the ML models for:
1. Scholarship Eligibility Prediction
2. Dropout Risk Prediction

We use Random Forest Classifier - a powerful ML algorithm that:
- Works well with mixed data types
- Handles non-linear relationships
- Provides feature importance
- Is resistant to overfitting
"""

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
import joblib
import os
from datetime import datetime


class MLService:
    """
    Main ML Service Class
    
    This class handles:
    - Training ML models
    - Making predictions
    - Saving/loading trained models
    """
    
    def __init__(self):
        # Initialize models as None (will be trained or loaded)
        self.scholarship_model = None
        self.dropout_model = None
        
        # Scalers for normalizing data
        self.scholarship_scaler = StandardScaler()
        self.dropout_scaler = StandardScaler()
        
        # Label encoders for categorical data
        self.label_encoders = {}
        
        # Create directory to save models
        self.model_dir = 'models'
        os.makedirs(self.model_dir, exist_ok=True)
        
        # Try to load existing models
        self._load_models()
    
    def _load_models(self):
        """Load pre-trained models if they exist"""
        try:
            scholarship_path = os.path.join(self.model_dir, 'scholarship_model.pkl')
            dropout_path = os.path.join(self.model_dir, 'dropout_model.pkl')
            
            if os.path.exists(scholarship_path):
                self.scholarship_model = joblib.load(scholarship_path)
                self.scholarship_scaler = joblib.load(os.path.join(self.model_dir, 'scholarship_scaler.pkl'))
                print("✓ Scholarship model loaded")
            
            if os.path.exists(dropout_path):
                self.dropout_model = joblib.load(dropout_path)
                self.dropout_scaler = joblib.load(os.path.join(self.model_dir, 'dropout_scaler.pkl'))
                self.label_encoders = joblib.load(os.path.join(self.model_dir, 'label_encoders.pkl'))
                print("✓ Dropout model loaded")
        except Exception as e:
            print(f"Note: Could not load models: {e}")
    
    def _save_models(self):
        """Save trained models to disk"""
        try:
            if self.scholarship_model:
                joblib.dump(self.scholarship_model, os.path.join(self.model_dir, 'scholarship_model.pkl'))
                joblib.dump(self.scholarship_scaler, os.path.join(self.model_dir, 'scholarship_scaler.pkl'))
            
            if self.dropout_model:
                joblib.dump(self.dropout_model, os.path.join(self.model_dir, 'dropout_model.pkl'))
                joblib.dump(self.dropout_scaler, os.path.join(self.model_dir, 'dropout_scaler.pkl'))
                joblib.dump(self.label_encoders, os.path.join(self.model_dir, 'label_encoders.pkl'))
        except Exception as e:
            print(f"Error saving models: {e}")
    
    # ========================================================================
    # SCHOLARSHIP ELIGIBILITY MODEL
    # ========================================================================
    
    def train_scholarship_model(self, training_data=None):
        """
        Train the scholarship eligibility model
        
        Features used:
        - CGPA (0-10)
        - Attendance percentage (0-100)
        - Family income (rupees)
        - Previous backlogs (count)
        - Extracurricular activities (count)
        - Year of study (1-4)
        
        Scholarship Criteria:
        - CGPA >= 8.0
        - Attendance >= 75%
        - Family income < 500,000
        - No backlogs
        - Extracurricular >= 2
        """
        print("\n📚 Training Scholarship Model...")
        
        # If no data provided, generate synthetic data for training
        if training_data is None:
            training_data = self._generate_scholarship_training_data(1000)
        
        # Convert to DataFrame for easier handling
        df = pd.DataFrame(training_data)
        
        # Define features (X) and target (y)
        feature_columns = [
            'cgpa', 
            'attendance_percentage', 
            'family_income',
            'previous_backlogs', 
            'extracurricular_activities', 
            'year'
        ]
        X = df[feature_columns]
        y = df['eligible']
        
        # Split into training and testing sets (80/20 split)
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        
        # Scale the features (normalize to similar ranges)
        X_train_scaled = self.scholarship_scaler.fit_transform(X_train)
        X_test_scaled = self.scholarship_scaler.transform(X_test)
        
        # Create and train Random Forest model
        self.scholarship_model = RandomForestClassifier(
            n_estimators=100,      # 100 decision trees
            max_depth=10,          # Maximum depth of each tree
            min_samples_split=5,   # Minimum samples to split a node
            min_samples_leaf=2,    # Minimum samples in a leaf
            random_state=42,       # For reproducibility
            class_weight='balanced' # Handle class imbalance
        )
        
        # Train the model
        self.scholarship_model.fit(X_train_scaled, y_train)
        
        # Test the model
        y_pred = self.scholarship_model.predict(X_test_scaled)
        
        # Calculate performance metrics
        metrics = {
            'accuracy': accuracy_score(y_test, y_pred),
            'precision': precision_score(y_test, y_pred, average='weighted'),
            'recall': recall_score(y_test, y_pred, average='weighted'),
            'f1_score': f1_score(y_test, y_pred, average='weighted')
        }
        
        # Save the model
        self._save_models()
        
        print(f"✓ Model trained - Accuracy: {metrics['accuracy']:.2%}")
        
        return {
            'success': True,
            'metrics': metrics,
            'training_samples': len(df)
        }
    
    def predict_scholarship_eligibility(self, features):
        """
        Predict scholarship eligibility for a student
        
        Args:
            features: dict with cgpa, attendance_percentage, family_income,
                     previous_backlogs, extracurricular_activities, year
        
        Returns:
            dict with eligible (bool), confidence (float), criteria_met, details
        """
        # Train model if not loaded
        if self.scholarship_model is None:
            self.train_scholarship_model()
        
        # Prepare feature array in the correct order
        feature_columns = [
            'cgpa',
            'attendance_percentage',
            'family_income',
            'previous_backlogs',
            'extracurricular_activities',
            'year'
        ]

        input_df = pd.DataFrame([{
            'cgpa': features['cgpa'],
            'attendance_percentage': features['attendance_percentage'],
            'family_income': features['family_income'],
            'previous_backlogs': features['previous_backlogs'],
            'extracurricular_activities': features['extracurricular_activities'],
            'year': features['year']
        }])

        feature_scaled = self.scholarship_scaler.transform(input_df[feature_columns])
        
        # Get prediction and probability
        prediction = self.scholarship_model.predict(feature_scaled)[0]
        probability = self.scholarship_model.predict_proba(feature_scaled)[0]
        
        # Check which criteria are met
        criteria = {
            'academic_excellence': features['cgpa'] >= 8.0,
            'good_attendance': features['attendance_percentage'] >= 75.0,
            'financial_need': features['family_income'] < 500000,
            'no_backlogs': features['previous_backlogs'] == 0,
            'extracurricular_participation': features['extracurricular_activities'] >= 2
        }
        
        # Generate recommendations if not eligible
        recommendations = []
        if not criteria['academic_excellence']:
            recommendations.append('Improve CGPA to 8.0 or above')
        if not criteria['good_attendance']:
            recommendations.append('Maintain attendance above 75%')
        if not criteria['no_backlogs']:
            recommendations.append('Clear all pending backlogs')
        if not criteria['extracurricular_participation']:
            recommendations.append('Participate in at least 2 extracurricular activities')
        
        details = {
            'cgpa_score': features['cgpa'],
            'attendance_score': features['attendance_percentage'],
            'criteria_passed': sum(criteria.values()),
            'total_criteria': len(criteria),
            'probability_eligible': float(probability[1]),
            'recommendations': recommendations
        }
        
        return {
            'eligible': bool(prediction),
            'confidence': float(max(probability)),
            'criteria_met': criteria,
            'details': details
        }
    
    # ========================================================================
    # DROPOUT RISK MODEL
    # ========================================================================
    
    def train_dropout_model(self, training_data=None):
        """
        Train the dropout risk prediction model
        
        Features used:
        - All scholarship features PLUS:
        - Parental education level
        - Distance from home
        
        Risk Levels:
        - Low: Risk score < 0.3
        - Medium: Risk score 0.3-0.6
        - High: Risk score > 0.6
        """
        print("\n📚 Training Dropout Model...")
        
        if training_data is None:
            training_data = self._generate_dropout_training_data(1000)
        
        df = pd.DataFrame(training_data)
        
        # Encode categorical variable (parental_education)
        if 'parental_education' not in self.label_encoders:
            self.label_encoders['parental_education'] = LabelEncoder()
            df['parental_education_encoded'] = self.label_encoders['parental_education'].fit_transform(
                df['parental_education']
            )
        else:
            df['parental_education_encoded'] = self.label_encoders['parental_education'].transform(
                df['parental_education']
            )
        
        # Features and target
        feature_columns = [
            'cgpa', 'attendance_percentage', 'family_income',
            'previous_backlogs', 'extracurricular_activities', 'year',
            'parental_education_encoded', 'distance_from_home'
        ]
        X = df[feature_columns]
        y = df['dropout_risk']
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        
        # Scale features
        X_train_scaled = self.dropout_scaler.fit_transform(X_train)
        X_test_scaled = self.dropout_scaler.transform(X_test)
        
        # Train model
        self.dropout_model = RandomForestClassifier(
            n_estimators=100,
            max_depth=12,
            min_samples_split=5,
            min_samples_leaf=2,
            random_state=42,
            class_weight='balanced'
        )
        
        self.dropout_model.fit(X_train_scaled, y_train)
        
        # Evaluate
        y_pred = self.dropout_model.predict(X_test_scaled)
        
        metrics = {
            'accuracy': accuracy_score(y_test, y_pred),
            'precision': precision_score(y_test, y_pred, average='weighted'),
            'recall': recall_score(y_test, y_pred, average='weighted'),
            'f1_score': f1_score(y_test, y_pred, average='weighted')
        }
        
        self._save_models()
        
        print(f"✓ Model trained - Accuracy: {metrics['accuracy']:.2%}")
        
        return {
            'success': True,
            'metrics': metrics,
            'training_samples': len(df)
        }
    
    def predict_dropout_risk(self, features):
        """
        Predict dropout risk for a student
        
        Returns risk level (low/medium/high) with contributing factors
        """
        if self.dropout_model is None:
            self.train_dropout_model()
        
        # Encode parental education
        parental_edu_encoded = 0
        if 'parental_education' in self.label_encoders:
            try:
                parental_edu_encoded = self.label_encoders['parental_education'].transform(
                    [features.get('parental_education', 'unknown')]
                )[0]
            except:
                parental_edu_encoded = 0
        
        # Prepare features
        feature_columns = [
            'cgpa', 'attendance_percentage', 'family_income',
            'previous_backlogs', 'extracurricular_activities', 'year',
            'parental_education_encoded', 'distance_from_home'
        ]

        input_df = pd.DataFrame([{
            'cgpa': features['cgpa'],
            'attendance_percentage': features['attendance_percentage'],
            'family_income': features['family_income'],
            'previous_backlogs': features['previous_backlogs'],
            'extracurricular_activities': features['extracurricular_activities'],
            'year': features['year'],
            'parental_education_encoded': parental_edu_encoded,
            'distance_from_home': features.get('distance_from_home', 0)
        }])

        feature_scaled = self.dropout_scaler.transform(input_df[feature_columns])
        prediction = self.dropout_model.predict(feature_scaled)[0]
        probability = self.dropout_model.predict_proba(feature_scaled)[0]
        
        # Map prediction to risk level
        risk_levels = ['low', 'medium', 'high']
        risk_level = risk_levels[prediction] if prediction < len(risk_levels) else 'medium'
        risk_score = float(max(probability))
        
        # Identify risk factors
        factors = []
        if features['cgpa'] < 6.0:
            factors.append({
                'factor': 'Low Academic Performance',
                'severity': 'high',
                'description': f"CGPA of {features['cgpa']} is below 6.0"
            })
        
        if features['attendance_percentage'] < 75.0:
            factors.append({
                'factor': 'Poor Attendance',
                'severity': 'high',
                'description': f"Attendance of {features['attendance_percentage']}% is below 75%"
            })
        
        if features['previous_backlogs'] > 2:
            factors.append({
                'factor': 'Multiple Backlogs',
                'severity': 'high',
                'description': f"{features['previous_backlogs']} pending backlogs"
            })
        
        if features['family_income'] < 200000:
            factors.append({
                'factor': 'Financial Constraints',
                'severity': 'medium',
                'description': 'Low family income may affect resources'
            })
        
        # Generate recommendations
        recommendations = []
        if features['cgpa'] < 6.0:
            recommendations.append({
                'category': 'Academic Support',
                'action': 'Enroll in remedial classes and peer tutoring',
                'priority': 'high'
            })
        
        if features['attendance_percentage'] < 75.0:
            recommendations.append({
                'category': 'Attendance Improvement',
                'action': 'Meet with academic advisor',
                'priority': 'high'
            })
        
        if features['previous_backlogs'] > 0:
            recommendations.append({
                'category': 'Academic Recovery',
                'action': 'Create plan to clear backlogs',
                'priority': 'high'
            })
        
        recommendations.append({
            'category': 'Counseling',
            'action': 'Schedule counseling sessions',
            'priority': 'medium'
        })
        
        return {
            'risk_level': risk_level,
            'risk_score': risk_score,
            'factors': factors,
            'recommendations': recommendations
        }
    
    # ========================================================================
    # TRAINING DATA GENERATION
    # ========================================================================
    
    def _generate_scholarship_training_data(self, n_samples=1000):
        """Generate synthetic training data for scholarship model"""
        np.random.seed(42)
        
        data = []
        for _ in range(n_samples):
            cgpa = np.random.uniform(5.0, 10.0)
            attendance = np.random.uniform(50.0, 100.0)
            income = np.random.randint(100000, 1500000)
            backlogs = np.random.randint(0, 5)
            extracurricular = np.random.randint(0, 10)
            year = np.random.randint(1, 5)
            
            # Determine eligibility based on criteria
            eligible = (
                cgpa >= 8.0 and
                attendance >= 75.0 and
                income < 500000 and
                backlogs == 0 and
                extracurricular >= 2
            )
            
            # Add some randomness (10% noise)
            if np.random.random() < 0.1:
                eligible = not eligible
            
            data.append({
                'cgpa': cgpa,
                'attendance_percentage': attendance,
                'family_income': income,
                'previous_backlogs': backlogs,
                'extracurricular_activities': extracurricular,
                'year': year,
                'eligible': 1 if eligible else 0
            })
        
        return data
    
    def _generate_dropout_training_data(self, n_samples=1000):
        """Generate synthetic training data for dropout model"""
        np.random.seed(42)
        
        parental_edu_options = ['none', 'high_school', 'graduate', 'postgraduate']
        
        data = []
        for _ in range(n_samples):
            cgpa = np.random.uniform(4.0, 10.0)
            attendance = np.random.uniform(40.0, 100.0)
            income = np.random.randint(100000, 2000000)
            backlogs = np.random.randint(0, 8)
            extracurricular = np.random.randint(0, 10)
            year = np.random.randint(1, 5)
            parental_edu = np.random.choice(parental_edu_options)
            distance = np.random.randint(0, 500)
            
            # Calculate risk score based on factors
            risk_score = 0
            if cgpa < 6.0: risk_score += 3
            if attendance < 75.0: risk_score += 3
            if backlogs > 2: risk_score += 2
            if income < 200000: risk_score += 1
            if extracurricular == 0: risk_score += 1
            if distance > 200: risk_score += 1
            
            # Map to risk level: 0=low, 1=medium, 2=high
            if risk_score >= 6:
                risk_level = 2
            elif risk_score >= 3:
                risk_level = 1
            else:
                risk_level = 0
            
            data.append({
                'cgpa': cgpa,
                'attendance_percentage': attendance,
                'family_income': income,
                'previous_backlogs': backlogs,
                'extracurricular_activities': extracurricular,
                'year': year,
                'parental_education': parental_edu,
                'distance_from_home': distance,
                'dropout_risk': risk_level
            })
        
        return data
    
    def get_model_metrics(self):
        """Get information about loaded models"""
        return {
            'scholarship_model': {
                'loaded': self.scholarship_model is not None,
                'version': '1.0'
            },
            'dropout_model': {
                'loaded': self.dropout_model is not None,
                'version': '1.0'
            }
        }