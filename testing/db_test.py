import unittest
from db.dbManager import getGallonsPerHourJSON, check_user, getCostByTail, getApp, db
from threading import Thread
from time import sleep
from web import createApp

class dbTest(unittest.TestCase):
    def test_tables(self):
        def TableTest():
            sleep(1)
            gallonsJSON = getGallonsPerHourJSON() # test aircraft table
            self.assertTrue(len(gallonsJSON) > 0, msg="aircraft table works")
            
            print(f"\n{'-'*70}")
            with db() as session:
                checkUserRes = check_user("alex", "no", session, isOperator=False) #test normal user table
                self.assertFalse(checkUserRes.get("success"))
                print("Normal User table works")
                
                self.assertIsNone(checkUserRes.get("usernameError"))
                print("User res higher than 0")
                
                print(f"\n{'-'*70}")
                
                checkAdminUserRes = check_user("alex_r", "no", session, isOperator=True) #test admin_user table
                self.assertFalse(checkAdminUserRes.get("success"), msg="admin_user table works")
                print("admin_user table works")
                
                self.assertIsNone(checkAdminUserRes.get("usernameError"))
                print("admin_user res higher than 0")
                
                print(f"\n{'-'*70}")
            
            checkTailsRes = getCostByTail("N194WM") #only shows up on flightaware site, tests tails table
            self.assertTrue(checkTailsRes.get("success"))
            print("tails table works")
        
        app = createApp()
        
        getApp(app)
        
        tableThread = Thread(target=TableTest)
        tableThread.start()
        
        app.run()
        
if __name__ == '__main__':
    unittest.main()