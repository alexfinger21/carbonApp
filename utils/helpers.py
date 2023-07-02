import urllib
from flask import session, redirect, current_app as app
from functools import wraps

def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        name = "" #change this later
        if (name):
            return f(*args, **kwargs)
        else:
            return redirect("login")