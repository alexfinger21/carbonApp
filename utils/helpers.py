import urllib
from flask import session, redirect, request
from functools import wraps
import json

from operator import itemgetter

from db import dbManager

def api_login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if (request.method == "POST"):
            data = request.get_json(force=True)
            print(data)
            checked_session = dbManager.check_session(data.get("username"), data.get("session"))
            if (checked_session["success"] == True):
                return f(*args, **kwargs)
            else:
                return json.dumps(checked_session)
        elif (request.method == "GET"):
            checked_session = dbManager.check_session(request.args.get("username"), request.args.get("session"))
            if (checked_session["success"] == True):
                return f(*args, **kwargs)
            else:
                return json.dumps(checked_session)
            
    return decorated_function

def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        print(request.path)
        if (False):
            return f(*args, **kwargs)
        elif request.path != "/login":
            return redirect("login")
    return decorated_function
