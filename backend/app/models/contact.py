from ..extensions import db

class ContactRequest(db.Model):
    __tablename__ = 'contact_requests'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), nullable=False)
    phone = db.Column(db.String(20))
    subject = db.Column(db.String(200))
    message = db.Column(db.Text, nullable=False)
    status = db.Column(db.String(20), default='new')  # new, replied, read
    ip_address = db.Column(db.String(45)) 
    user_agent = db.Column(db.Text) 
    created_at = db.Column(db.DateTime, server_default=db.func.now())
    updated_at = db.Column(db.DateTime, server_default=db.func.now(), onupdate=db.func.now())

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'phone': self.phone,
            'subject': self.subject,
            'message': self.message,
            'status': self.status,
            'ip_address': self.ip_address,
            'user_agent': self.user_agent,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

# Settings for contacts
# class SiteSettings(db.Model):
#     __tablename__ = 'site_settings'
    
#     id = db.Column(db.Integer, primary_key=True)
#     key = db.Column(db.String(100), unique=True, nullable=False)
#     value = db.Column(db.Text)
    
#     @classmethod
#     def get_setting(cls, key, default=None):
#         setting = cls.query.filter_by(key=key).first()
#         return setting.value if setting else default
    
#     @classmethod
#     def set_setting(cls, key, value):
#         setting = cls.query.filter_by(key=key).first()
#         if setting:
#             setting.value = value
#         else:
#             setting = cls(key=key, value=value)
#             db.session.add(setting)