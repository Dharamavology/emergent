import requests
import sys
import json
from datetime import datetime

class WorkLinkAPITester:
    def __init__(self, base_url="https://worklink-local.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.worker_user_id = None
        self.employer_user_id = None
        self.job_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return success, response.json()
                except:
                    return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Response: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        success, response = self.run_test(
            "Root API Endpoint",
            "GET",
            "",
            200
        )
        return success

    def test_job_categories(self):
        """Test job categories endpoint"""
        success, response = self.run_test(
            "Job Categories",
            "GET",
            "categories",
            200
        )
        if success and 'categories' in response:
            print(f"   Found {len(response['categories'])} categories")
            return True
        return False

    def test_register_worker(self):
        """Test worker registration"""
        worker_data = {
            "email": "john.worker@test.com",
            "password": "password123",
            "full_name": "John Worker",
            "user_type": "worker",
            "job_category": "Construction & Labor",
            "hourly_rate": 25.0,
            "phone": "555-0101",
            "bio": "Experienced construction worker",
            "address": {
                "street": "123 Worker St",
                "city": "WorkerCity",
                "state": "CA",
                "zip_code": "90210",
                "country": "USA"
            }
        }
        
        success, response = self.run_test(
            "Worker Registration",
            "POST",
            "auth/register",
            200,
            data=worker_data
        )
        
        if success and 'access_token' in response:
            self.worker_user_id = response['user']['id']
            print(f"   Worker ID: {self.worker_user_id}")
            return True
        return False

    def test_register_employer(self):
        """Test employer registration"""
        employer_data = {
            "email": "jane.employer@test.com",
            "password": "password123",
            "full_name": "Jane Employer",
            "user_type": "employer",
            "job_category": "Construction & Labor",
            "hourly_rate": 30.0,
            "phone": "555-0102",
            "bio": "Small business owner",
            "address": {
                "street": "456 Employer Ave",
                "city": "EmployerTown",
                "state": "CA",
                "zip_code": "90211",
                "country": "USA"
            }
        }
        
        success, response = self.run_test(
            "Employer Registration",
            "POST",
            "auth/register",
            200,
            data=employer_data
        )
        
        if success and 'access_token' in response:
            self.employer_user_id = response['user']['id']
            print(f"   Employer ID: {self.employer_user_id}")
            return True
        return False

    def test_login_worker(self):
        """Test worker login"""
        login_data = {
            "email": "john.worker@test.com",
            "password": "password123"
        }
        
        success, response = self.run_test(
            "Worker Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            print(f"   Token received: {self.token[:20]}...")
            return True
        return False

    def test_login_employer(self):
        """Test employer login"""
        login_data = {
            "email": "jane.employer@test.com",
            "password": "password123"
        }
        
        success, response = self.run_test(
            "Employer Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            print(f"   Token received: {self.token[:20]}...")
            return True
        return False

    def test_get_current_user(self):
        """Test get current user endpoint"""
        success, response = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200
        )
        
        if success and 'id' in response:
            print(f"   User: {response['full_name']} ({response['user_type']})")
            return True
        return False

    def test_create_job(self):
        """Test job creation (employer only)"""
        job_data = {
            "title": "House Cleaning Service",
            "description": "Need someone to clean a 3-bedroom house. Must be thorough and reliable.",
            "job_category": "Cleaning Services",
            "hourly_rate": 20.0,
            "requirements": "Experience with residential cleaning, own supplies preferred",
            "address": {
                "street": "789 Clean St",
                "city": "CleanTown",
                "state": "CA",
                "zip_code": "90212",
                "country": "USA"
            }
        }
        
        success, response = self.run_test(
            "Create Job",
            "POST",
            "jobs",
            200,
            data=job_data
        )
        
        if success and 'id' in response:
            self.job_id = response['id']
            print(f"   Job ID: {self.job_id}")
            return True
        return False

    def test_get_jobs(self):
        """Test get jobs endpoint"""
        success, response = self.run_test(
            "Get Jobs",
            "GET",
            "jobs",
            200
        )
        
        if success and isinstance(response, list):
            print(f"   Found {len(response)} jobs")
            return True
        return False

    def test_get_my_jobs(self):
        """Test get my jobs endpoint (employer only)"""
        success, response = self.run_test(
            "Get My Jobs",
            "GET",
            "jobs/my",
            200
        )
        
        if success and isinstance(response, list):
            print(f"   Found {len(response)} posted jobs")
            return True
        return False

    def test_status_check(self):
        """Test status check endpoints"""
        status_data = {
            "client_name": "API Test Client"
        }
        
        success, response = self.run_test(
            "Create Status Check",
            "POST",
            "status",
            200,
            data=status_data
        )
        
        if success:
            # Test get status checks
            success2, response2 = self.run_test(
                "Get Status Checks",
                "GET",
                "status",
                200
            )
            return success and success2
        return False

def main():
    print("🚀 Starting WorkLink API Tests")
    print("=" * 50)
    
    tester = WorkLinkAPITester()
    
    # Test basic endpoints
    print("\n📋 Testing Basic Endpoints...")
    tester.test_root_endpoint()
    tester.test_job_categories()
    
    # Test authentication flow
    print("\n🔐 Testing Authentication...")
    
    # Try to register users (might fail if they already exist)
    print("\n👤 Testing User Registration...")
    tester.test_register_worker()
    tester.test_register_employer()
    
    # Test login with existing users
    print("\n🔑 Testing Login...")
    if not tester.test_login_worker():
        print("❌ Worker login failed, stopping tests")
        return 1
    
    tester.test_get_current_user()
    
    # Test worker endpoints
    print("\n👷 Testing Worker Endpoints...")
    tester.test_get_jobs()
    
    # Switch to employer
    print("\n👔 Testing Employer Endpoints...")
    if not tester.test_login_employer():
        print("❌ Employer login failed, stopping employer tests")
    else:
        tester.test_get_current_user()
        tester.test_create_job()
        tester.test_get_my_jobs()
        tester.test_get_jobs()  # Test jobs from employer perspective
    
    # Test status endpoints
    print("\n📊 Testing Status Endpoints...")
    tester.test_status_check()
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print(f"❌ {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())