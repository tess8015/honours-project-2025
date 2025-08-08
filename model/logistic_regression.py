from pathlib import Path

import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC  # Import the SVM module
from sklearn.metrics import accuracy_score
from sklearn.model_selection import cross_val_score


def get_test_and_train_data():
    """
    Load the training and test data from the CSV files
    """
    base_dir = Path(__file__).parent.parent
    training_file_path = base_dir / 'data_set' / 'URL_ds' / 'training_data.csv'
    test_file_path = base_dir / 'data_set' / 'URL_ds' / 'test_data.csv'

    train_data = pd.read_csv(training_file_path)
    test_data = pd.read_csv(test_file_path)

    X_train = train_data.drop(columns=['Label'])
    y_train = train_data['Label']

    X_test = test_data.drop(columns=['Label'])
    y_test = test_data['Label']

    return X_train, y_train, X_test, y_test


def train_and_cross_eval(model, X_train, y_train):
    """
    Train the model and print its evaluation using cross-validation
    """
    cv_scores = cross_val_score(model, X_train, y_train, cv=5)  # 5-fold cross-validation

    print("Cross-validation scores:", cv_scores)
    print("Mean CV score:", cv_scores.mean())

    model.fit(X_train, y_train)

    return model

def evaluate_model(model, X_test, y_test):
    """
    Evaluate the model on the test set
    """
    y_pred = model.predict(X_test)
    test_accuracy = accuracy_score(y_test, y_pred)
    print("Test set accuracy:", test_accuracy)


if __name__ == '__main__':
    X_train, y_train, X_test, y_test = get_test_and_train_data()

    # Logistic Regression
    log_reg = LogisticRegression(random_state=0, max_iter=10000, verbose=1)
    log_reg_trained = train_and_cross_eval(log_reg, X_train, y_train)
    evaluate_model(log_reg_trained, X_test, y_test)
