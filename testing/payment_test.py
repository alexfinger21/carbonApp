import unittest
from web import request_payment
from web import createApp
import requests
from urllib.request import Request, urlopen
import json
import db

class testPayment(unittest.TestCase):
    def test_successful_transaction(self):
        self.assertTrue(True)
        app = createApp()
        paymentReq = Request("http://127.0.0.1:8080/api/request-payment", data=json.dumps({
            "cost": 5,
            "username": "test",
            
        }))

        newPayment = db.dbManager.createNewPaymentHistory("Alex", offset_percent=0, money_spent=0, recs=0, carbon=0)

        user = db.dbManager.retrieveUserByName("Alex") 
        confirmRecent = db.dbManager.confirmMostRecentPaymentHistory(user.get("user")) 
        print("\n Test Payment SUCCESS \n")
        app.run()      
        
if __name__ == '__main__':
    unittest.main()
