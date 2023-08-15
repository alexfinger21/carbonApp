from sqlalchemy import Column, Sequence, Integer, String, DateTime, DECIMAL
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()

class User(Base):
    __tablename__ = 'user'
    u_id = Column(Integer, primary_key=True, autoincrement=True)
    u_name = Column(String(100))
    u_email = Column(String(100))
    u_password = Column(String(100))
    u_timeout = Column(DateTime(timezone=True), default=datetime.utcnow)
    u_created_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    u_updated_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    u_session = Column(String(100))
    
    def __repr__(self):
        return "<User (u_id='%d', u_name='%s', u_email='%s', u_password='%s', u_timeout='%s', u_created_at='%s', u_updated_at='%s', u_session='%s')>" % (self.u_id, self.u_name, self.u_email, self.u_password, self.u_timeout, self.u_created_at, self.u_updated_at, self.u_session)
    
class Aircraft(Base):
    __tablename__ = "greenskies"
    a_code = Column(String(10), primary_key=True, autoincrement=True)
    a_aircraft = Column(String(30))
    a_cph = Column(DECIMAL(precision=10, scale=2))
    def __repr__(self):
        return "<Aircraft (a_code='%s', a_aircraft='%a', a_cph='%d')>" % (self.a_code, self.a_aircraft, self.a_cph)