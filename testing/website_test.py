import json
import unittest
from web import createApp
from threading import Thread
from urllib.request import Request, urlopen
from urllib import parse  
from flask import request

class testWebsite(unittest.TestCase):
    def test_pages(self):
        
        def testPages():
            homepage = urlopen("http://127.0.0.1:8080/") #GET test HOMEPAGE
            print(homepage.read().decode("utf-8"))
            self.assertTrue(homepage.getcode() == 200)
            
            print(f"\n{'-'*70}")
            
            apiFINDReq = Request("http://127.0.0.1:8080/api/find", data=json.dumps({"test": True}).encode(), method="POST")
            apiFIND = urlopen(apiFINDReq) #POST test api/find
            apiFIND = json.loads(apiFIND.read())
            print(apiFIND)
            self.assertEqual(apiFIND.get("success"), False)
            
        testThread = Thread(target=testPages)
        testThread.start()
        
        app = createApp()
        app.run(host="127.0.0.1", port=8080, debug=True)

if __name__ == "__main__":
    unittest.main()