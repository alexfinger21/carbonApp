from sqlalchemy import Column, ForeignKey, Sequence, Integer, String, DateTime, DECIMAL, Text, Boolean, VARCHAR
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship

from datetime import datetime

Base = declarative_base()

class User(Base):
    __tablename__ = 'user'
    u_id = Column(Integer, primary_key=True, autoincrement=True)
    u_name = Column(String(100))
    u_email = Column(String(100))
    u_password = Column(String(100))
    u_timeout = Column(String(191), default=str(datetime.utcnow()))
    u_created_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    u_updated_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    u_session = Column(String(191))
    u_confirmed = Column(Boolean, default=False)
    u_confirmed_on = Column(DateTime(timezone=True))
    u_confirmed_key = Column(String(100))
    u_reset_pass = Column(Boolean, default=False)
    u_customer_id = Column(VARCHAR(255), default="")
    payment_histories = relationship("Payment_History", back_populates="user")

    def __repr__(self):
        return f"<User (u_id='{self.u_id}', u_name='{self.u_name}', u_email='{self.u_email}', u_password='{self.u_password}', u_timeout='{self.u_timeout}', u_created_at='{self.u_created_at}', u_updated_at='{self.u_updated_at}', u_session='{self.u_session}', u_confirmed='{self.u_confirmed}', u_confirmed_on='{self.u_confirmed_on}', u_confirmed_key='{self.u_confirmed_key}', u_reset_pass='{self.u_reset_pass}', u_customer_id='{self.u_customer_id}')>"


class Aircraft(Base):
    __tablename__ = "aircraft"
    a_id = Column(Integer, primary_key=True, autoincrement=True)
    Code = Column(Text(100))
    Aircraft = Column(Text(100))
    CostPerHour = Column(DECIMAL(precision=10, scale=2))
    GallonsPerHour = Column(DECIMAL(precision=10, scale=2))
    tails = relationship("Tails", back_populates="aircraft") 

    def __repr__(self):
        return f"<Aircraft (Code='{self.Code}', Aircraft='{self.Aircraft}', CostPerHour='{self.CostPerHour}', GallonsPerHour='{self.GallonsPerHour}')>"

class Admin_User(Base):
    __tablename__ = "admin_user"
    u_id = Column(Integer, primary_key=True, autoincrement=True)
    u_name = Column(String(100))
    u_email = Column(String(100))
    u_password = Column(String(100))
    u_session = Column(String(191))
    u_timeout = Column(String(191), default=str(datetime.utcnow()))
    u_created_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    u_updated_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    u_confirmed = Column(Boolean, default=False)
    u_confirmed_on = Column(DateTime(timezone=True), default=datetime.utcnow)
    u_confirmed_key = Column(String(100))
    u_reset_pass = Column(Boolean, default=False)
    
    def __repr__(self):
        return f"<Admin_User (u_id='{self.u_id}', u_name='{self.u_name}', u_email='{self.u_email}', u_password='{self.u_password}', u_timeout='{self.u_timeout}', u_created_at='{self.u_created_at}', u_updated_at='{self.u_updated_at}', u_session='{self.u_session}', u_confirmed='{self.u_confirmed}', u_confirmed_on='{self.u_confirmed_on}', u_confirmed_key='{self.u_confirmed_key}', u_reset_pass='{self.u_reset_pass}')>"

class Tails(Base):
    __tablename__ = "tails"
    t_id = Column(Integer, primary_key=True, autoincrement=True)
    tail_num = Column(String(15), nullable=False)
    a_id = Column(Integer, ForeignKey("aircraft.a_id"), nullable=False)
    aircraft = relationship("Aircraft", back_populates="tails")

    def __repr__(self):
        return f"<Tails (t_id='{self.t_id}', tail_num='{self.tail_num}', a_id='{self.a_id}')>"

class Payment_History(Base):
    __tablename__ = "payment_history"
    p_id = Column(Integer, ForeignKey("flight_history.p_id"), primary_key=True, autoincrement=True)
    u_id = Column(Integer, ForeignKey("user.u_id"), nullable=False) #no ondelete="CASCADE" b/c we want the payments to stay even if the account is deleted by the user
    offset_percent = Column(Integer, nullable=False)
    money_spent = Column(DECIMAL(precision=15, scale=2), nullable=False)
    recs = Column(DECIMAL(precision=7, scale=2), nullable=False)
    carbon = Column(DECIMAL(precision=15, scale=2), nullable=False)
    confirmed = Column(Boolean, default=False)
    user = relationship("User", back_populates="payment_histories")
    flight_history = relationship("Flight_History", back_populates="payment_history")

    def __repr__(self):
        return f"<Payment_History (p_id={self.p_id}, u_id={self.u_id}, offset_percent={self.offset_percent}, money_spent={self.money_spent}, recs={self.recs}, carbon={self.carbon}, confirmed={self.confirmed})>"

class Flight_History(Base):
    __tablename__ = "flight_history"
    p_id = Column(Integer, ForeignKey("payment_history.p_id"), primary_key=True)
    aircraftType = Column(String(255))
    arrival = Column(DateTime(timezone=True), default=datetime.utcnow)
    departure = Column(DateTime(timezone=True), default=datetime.utcnow)
    destination = Column(String(255))
    distance = Column(Integer)
    duration = Column(Integer)
    fa_flight_id = Column(String(255))
    flight_number = Column(String(255))
    iata = Column(String(10))
    icao = Column(String(10))
    origin = Column(String(255))
    registration = Column(String(255))
    stops = Column(String(255))
    payment_history = relationship("Payment_History", back_populates="flight_history")

    def __repr__(self):
        return (f"<Flight_History (p_id={self.p_id}, aircraftType={self.aircraftType}, arrival={self.arrival}, "
                f"departure={self.departure}, destination={self.destination}, distance={self.distance}, "
                f"duration={self.duration}, fa_flight_id={self.fa_flight_id}, flight_number={self.flight_number}, "
                f"iata={self.iata}, icao={self.icao}, origin={self.origin}, registration={self.registration}, stops={self.stops})>")

class Banned_Ips(Base):
    __tablename__ = "banned_ips"
    ip = Column(Integer, primary_key=True, autoincrement=False)
    timeout = Column(DateTime(timezone=True))

    def __repr__(self):
        return f"<Banned_Ips (ip={self.ip}, timeout={self.timeout}>"
