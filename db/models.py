from sqlalchemy import Column, Sequence, Integer, String, DateTime
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class User(Base):
    __tablename__ = 'hashtags'
    u_id = Column(Integer, primary_key=True)
    u_uuid = Column(String(36), unique=True, nullable=False)
    u_name = Column(String(100))
    u_email = Column(String(100))
    u_password = Column(String(100))

    def __repr__(self):
        return "<User (u_id='%d', u_uuid='%s', u_name='%s', u_email='%s', u_password='%s')>" % (self.u_id, self.u_uuid, self.u_name, self.u_email, self.u_password)