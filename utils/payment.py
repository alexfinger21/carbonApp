from utils.mail import sendMail
import db
from datetime import datetime

def handle_payment_intent_succeeded(payment_intent, RECs=0):
    try:
        user = db.dbManager.retrieveUserByCustomerId(payment_intent.client_secret)
        sendMail(user.u_email, f"Thank you for contributing {RECs} REC to neutralize the plane's carbon footprint!", subject=f"Greenskies payment on {datetime.now().strftime('%m/%d/%Y, %H:%M:%S')}")
    except Exception as e:
        print("There was an error sending success REC email: " + str(e), flush=True)
        return {"success": False, "message": "An Error Occured on the Server"}