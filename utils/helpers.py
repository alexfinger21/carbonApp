import urllib
from flask import session, redirect, request
from functools import wraps

def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        print(request.path)
        if (False):
            return f(*args, **kwargs)
        elif request.path != "/login":
            return redirect("login")
    return decorated_function