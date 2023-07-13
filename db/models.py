from sqlalchemy import Column, Sequence, Integer, String, DateTime, Sequence
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class User(Base):
    __tablename__ = 'user'
    u_id = Column(Integer, Sequence("user_id_seq"), primary_key=True, autoincrement=True)
    u_name = Column(String(100))
    u_email = Column(String(100))
    u_password = Column(String(100))

    def __repr__(self):
        return "<User (u_id='%d', u_name='%s', u_email='%s', u_password='%s')>" % (self.u_id, self.u_name, self.u_email, self.u_password)