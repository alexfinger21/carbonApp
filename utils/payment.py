from utils.mail import sendMail
import db

app = None

def getApp(globalApp):
    global app

    app = globalApp

def handle_payment_intent_succeeded(payment_intent, amount=0):
    if payment_intent.get("customer") == None:
        app.logger.warning("Payment Succeeded: User Unidentified (no customer ID)")
        return {"success": False, "message": "User Unidentified"}

    user = None

    if (payment_intent.metadata.username != "Guest"):
        user = db.dbManager.retrieveUserByCustomerId(payment_intent.customer)
    else:
        user = db.dbManager.retrieveUserByName("!guest").get("user")

    if user == None:
        app.logger.warning("Payment Succeeded: User Unidentified (user not found)")
        return {"success": False, "message": "User Unidentified"}

    db.dbManager.confirmMostEarlyPaymentHistory(user)

    app.logger.warning(user)
    if (user.u_email != '-'):
        sendMail(
            email = user.u_email,
            template = "payment-success",
            content = f"""Your payment of ${amount / 100} has been received and is going towards offsetting the selected percentage of CO2 emissions from your flight.
            We thank you on behalf of our children's planet and future."""
        )

    app.logger.warning("Got here 3")
