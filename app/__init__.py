from flask import Flask
from flask_cors import CORS
from flask_login import LoginManager
from app.config import Config
from app.models import db, Admin

login_manager = LoginManager()
login_manager.login_view = 'auth.login'
login_manager.login_message = '请先登录后再访问此页面。'

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    db.init_app(app)
    CORS(app)
    login_manager.init_app(app)

    from app.routes.auth import auth_bp
    from app.routes.api import api_bp
    from app.routes.admin import admin_bp
    app.register_blueprint(auth_bp)
    app.register_blueprint(api_bp)
    app.register_blueprint(admin_bp)

    with app.app_context():
        db.create_all()
        if not Admin.query.filter_by(username=app.config['ADMIN_USERNAME']).first():
            admin = Admin(username=app.config['ADMIN_USERNAME'])
            admin.set_password(app.config['ADMIN_PASSWORD'])
            db.session.add(admin)
            db.session.commit()

    return app

@login_manager.user_loader
def load_user(user_id):
    return db.session.get(Admin, int(user_id))
