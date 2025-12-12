import requests
import sys
import json
from datetime import datetime

class StrikerStoryAPITester:
    def __init__(self, base_url="https://football-career-126.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.player_id = None
        self.match_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params, timeout=30)
            elif method == 'POST':
                if params:
                    response = requests.post(url, json=data, headers=headers, params=params, timeout=30)
                else:
                    response = requests.post(url, json=data, headers=headers, timeout=30)

            print(f"   Status: {response.status_code}")
            
            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed")
                try:
                    response_data = response.json()
                    print(f"   Response keys: {list(response_data.keys()) if isinstance(response_data, dict) else 'Non-dict response'}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Error text: {response.text[:200]}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_career_start(self):
        """Test career start endpoint"""
        test_name = f"test_player_{datetime.now().strftime('%H%M%S')}"
        success, response = self.run_test(
            "Career Start",
            "POST",
            "career/start",
            200,
            params={"ad": test_name, "soyad": "Test"}
        )
        if success and 'oyuncu' in response:
            self.player_id = response['oyuncu']['id']
            print(f"   Player ID: {self.player_id}")
            return True
        return False

    def test_career_status(self):
        """Test career status endpoint"""
        if not self.player_id:
            print("❌ Skipping career status - no player ID")
            return False
            
        success, response = self.run_test(
            "Career Status",
            "GET",
            "career/status",
            200,
            params={"oyuncu_id": self.player_id}
        )
        
        if success and 'sonraki_mac' in response and response['sonraki_mac']:
            self.match_id = response['sonraki_mac']['id']
            print(f"   Next Match ID: {self.match_id}")
        
        return success

    def test_pre_match(self):
        """Test pre-match endpoint"""
        if not self.match_id:
            print("❌ Skipping pre-match - no match ID")
            return False
            
        success, response = self.run_test(
            "Pre-Match Info",
            "GET",
            f"match/pre-match/{self.match_id}",
            200
        )
        return success

    def test_match_simulate(self):
        """Test match simulation"""
        if not self.match_id or not self.player_id:
            print("❌ Skipping match simulation - missing IDs")
            return False
            
        success, response = self.run_test(
            "Match Simulation",
            "POST",
            f"match/simulate/{self.match_id}",
            200,
            params={"oyuncu_id": self.player_id}
        )
        return success

    def test_match_complete(self):
        """Test match completion with AI comments"""
        if not self.match_id or not self.player_id:
            print("❌ Skipping match completion - missing IDs")
            return False
            
        print("   Waiting for AI comment generation (may take 10-15 seconds)...")
        success, response = self.run_test(
            "Match Complete (AI Comments)",
            "POST",
            f"match/complete/{self.match_id}",
            200,
            params={"oyuncu_id": self.player_id}
        )
        
        if success:
            # Check if AI comments are present
            ai_comments = ['teknik_direktor', 'medya', 'sosyal_medya']
            for comment_type in ai_comments:
                if comment_type in response and response[comment_type]:
                    print(f"   ✅ {comment_type}: {response[comment_type][:50]}...")
                else:
                    print(f"   ❌ Missing {comment_type} comment")
        
        return success

    def test_league_table(self):
        """Test league table endpoint"""
        success, response = self.run_test(
            "League Table",
            "GET",
            "league/table",
            200
        )
        return success

    def test_player_profile(self):
        """Test player profile endpoint"""
        if not self.player_id:
            print("❌ Skipping player profile - no player ID")
            return False
            
        success, response = self.run_test(
            "Player Profile",
            "GET",
            f"player/{self.player_id}",
            200
        )
        return success

def main():
    print("🚀 Starting Striker Story API Tests")
    print("=" * 50)
    
    tester = StrikerStoryAPITester()
    
    # Test sequence
    tests = [
        ("Career Start", tester.test_career_start),
        ("Career Status", tester.test_career_status),
        ("Pre-Match Info", tester.test_pre_match),
        ("Match Simulation", tester.test_match_simulate),
        ("Match Complete", tester.test_match_complete),
        ("League Table", tester.test_league_table),
        ("Player Profile", tester.test_player_profile)
    ]
    
    for test_name, test_func in tests:
        try:
            test_func()
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {str(e)}")
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    elif tester.tests_passed < tester.tests_run / 2:
        print("🚨 Major issues detected - more than 50% of tests failed")
        return 2
    else:
        print("⚠️  Some tests failed - needs investigation")
        return 1

if __name__ == "__main__":
    sys.exit(main())