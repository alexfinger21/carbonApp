import json
import unittest
from web import createApp
from threading import Thread
import requests
from urllib.request import Request, urlopen

class testWebsite(unittest.TestCase):
    def test_pages(self):
        
        def testPages():
            homepage = urlopen("http://127.0.0.1:8080/") #GET test HOMEPAGE
            print(homepage.read().decode("utf-8"))
            self.assertEqual(homepage.getcode(), 200)
            print("Homepage test success")
            
            print(f"\n{'-'*70}")
            
            apiFINDReq = Request("http://127.0.0.1:8080/api/find", data=json.dumps({"test": True}).encode(), method="POST") #test if login required works
            apiFIND = urlopen(apiFINDReq) #POST test api/find
            apiFIND = json.loads(apiFIND.read())
            print(apiFIND)
            
            self.assertEqual(apiFIND.get("success"), False)
            print("api/find test success")
            
            fake_page = requests.get("http://127.0.0.1:8080/nonexistent") #GET test HOMEPAGE
            print(fake_page.status_code)
            self.assertEqual(fake_page.status_code, 404)
            print("404 page test success")
           
            print("Website Test SUCCESS")

        testThread = Thread(target=testPages)
        testThread.start()
        
        app = createApp()
        app.run(host="127.0.0.1", port=8080, debug=True)

if __name__ == "__main__":
    unittest.main()
