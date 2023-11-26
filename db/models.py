from sqlalchemy import Column, Sequence, Integer, String, DateTime, DECIMAL, Text, Boolean, VARCHAR
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()

class User(Base):
    __tablename__ = 'user'
    u_id = Column(Integer, primary_key=True, autoincrement=True)
    u_name = Column(String(100))
    u_email = Column(String(100))
    u_password = Column(String(100))
    u_timeout = Column(DateTime(timezone=True), default=datetime.utcnow, nullable=True)
    u_created_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    u_updated_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    u_session = Column(String(100))
    u_confirmed = Column(Boolean, default=False)
    u_confirmed_on = Column(DateTime(timezone=True), default=datetime.utcnow)
    u_confirmed_key = Column(String(100))
    u_reset_pass = Column(Boolean, default=False)
    u_customer_id = Column(VARCHAR(255), default="")
    
    def __repr__(self):
        return "<User (u_id='%d', u_name='%s', u_email='%s', u_password='%s', u_timeout='%s', u_created_at='%s', u_updated_at='%s', u_session='%s', u_confirmed='%s', u_confirmed_on='%s', u_confirmed_key'%s', u_reset_pass='%s')>" % (
            self.u_id, self.u_name, self.u_email, self.u_password, self.u_timeout, self.u_created_at, self.u_updated_at, self.u_session, self.u_confirmed, self.u_confirmed_on, self.u_confirmed_key, self.u_reset_pass, self.u_customer_id)


class Aircraft(Base):
    __tablename__ = "aircraft"
    a_id = Column(Integer, primary_key=True, autoincrement=True)
    Code = Column(Text(100))
    Aircraft = Column(Text(100))
    CostPerHour = Column(DECIMAL(precision=10, scale=2))
    GallonsPerHour = Column(DECIMAL(precision=10, scale=2))
    def __repr__(self):
        return "<Aircraft (Code='%s', Aircraft='%a', CostPerHour='%d', GallonsPerHour='%d')>" % (self.Code, self.Aircraft, self.CostPerHour, self.GallonsPerHour)

class Admin_User(Base):
    __tablename__ = "admin_user"
    u_id = Column(Integer, primary_key=True, autoincrement=True)
    u_name = Column(String(100))
    u_email = Column(String(100))
    u_password = Column(String(100))
    u_session = Column(String(100))
    u_timeout = Column(DateTime(timezone=True), default=datetime.utcnow, nullable=True)
    u_created_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    u_updated_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    u_confirmed = Column(Boolean, default=False)
    u_confirmed_on = Column(DateTime(timezone=True), default=datetime.utcnow)
    u_confirmed_key = Column(String(100))
    u_reset_pass = Column(Boolean, default=False)
    
    def __repr__(self):
        return "<Admin_User (u_id='%d', u_name='%s', u_email='%s', u_password='%s', u_timeout='%s', u_created_at='%s', u_updated_at='%s', u_session='%s', u_confirmed='%s', u_confirmed_on='%s', u_confirmed_key'%s', u_reset_pass'%s')>" % (
            self.u_id, self.u_name, self.u_email, self.u_password, self.u_timeout, self.u_created_at, self.u_updated_at, self.u_session, self.u_confirmed, self.u_confirmed_on, self.u_confirmed_key, self.u_reset_pass)

class Tails(Base):
    __tablename__ = "tails"
    t_id = Column(Integer, primary_key=True, autoincrement=True)
    tail_num = Column(String(15), nullable=False)
    Code = Column(String(15), nullable=False)
    Aircraft = Column(String(100), nullable=False)
    CostPerHour = Column(DECIMAL(precision=10, scale=2), nullable=True)
    GallonsPerHour = Column(DECIMAL(precision=10, scale=2), nullable=True)
    
    def __repr__(self):
        return "<Tails (t_id='%d', tail_num='%s', CostPerHour='%d', GallonsPerHour='%d', Code='%s', Aircraft='%s')>" % (self.t_id, self.tail_num, self.CostPerHour, self.GallonsPerHour, self.Code, self.Aircraft)