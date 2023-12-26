from utils.mail import sendMail
import db
from datetime import datetime

app = None

def getApp(globalApp):
    global app
    
    app = globalApp

def handle_payment_intent_succeeded(payment_intent, amount=0):
    try:
        app.logger.warning("Got here 0")
        if payment_intent.get("customer") == None:
            app.logger.warning("Payment Succeeded: User Unidentified (no customer ID)")
            return {"success": False, "message": "User Unidentified"}
        
        app.logger.warning("Got here 1")
        
        user = db.dbManager.retrieveUserByCustomerId(payment_intent.customer)

        app.logger.warning("Got here 2")

        if user == None or user.get("u_email") == None:
            app.logger.warning("Payment Succeeded: User Unidentified (email not found)")
            return {"success": False, "message": "User Unidentified"}
        
        sendMail(
            email = user.u_email,
            template = "payment-success",
            content = f"""Your payment of ${amount / 100} has been received and is going towards offsetting the selected percentage of CO2 emissions from your flight.
            We thank you on behalf of our children's planet and future."""
        )
        app.logger.warning("Got here 3")

    except Exception as e:
        app.logger.error("There was an error sending success REC email: " + str(e))
        return {"success": False, "message": "An Error Occured on the Server"}