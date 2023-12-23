from utils.mail import sendMail
import db
from datetime import datetime

app = None

def getApp(globalApp):
    global app
    
    app = globalApp

def handle_payment_intent_succeeded(payment_intent, RECs=0):
    try:
        user = db.dbManager.retrieveUserByCustomerId(payment_intent.customer)
        sendMail(
            email=user.u_email,
            template="email.html",
            content=f"Thank you for contributing {RECs} REC to neutralize the plane's carbon footprint!",
            subject=f"Greenskies payment on {datetime.now().strftime('%m/%d/%Y, %H:%M:%S')}",
            isVerify=False)
    except Exception as e:
        app.logger.error("There was an error sending success REC email: " + str(e), flush=True)
        return {"success": False, "message": "An Error Occured on the Server"}