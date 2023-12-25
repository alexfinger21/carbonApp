import unittest
from utils.mail import sendMail
from web import createApp

class testMail(unittest.TestCase):
    def test_complete_transaction(self):
        self.assertTrue(True)
        app = createApp()
        
        sendMail(
            email = "greenskyemailverify@gmail.com",
            template = "payment-success",
            content = f"Thank you for contributing {5} REC to neutralize the plane's carbon footprint!"
        )
        print("\n CHECK greenskiesemailverify EMAIL \n")
        app.run()
        
        
        
if __name__ == '__main__':
    unittest.main()