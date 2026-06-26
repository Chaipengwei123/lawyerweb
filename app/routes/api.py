from flask import Blueprint, request, jsonify
from app.models import db, Contact, Case, Blog

api_bp = Blueprint('api', __name__, url_prefix='/api')

@api_bp.route('/contact', methods=['POST'])
def submit_contact():
    data = request.get_json(silent=True) or {}
    name = (data.get('name') or '').strip()
    phone = (data.get('phone') or '').strip()
    email = (data.get('email') or '').strip()
    message = (data.get('message') or '').strip()
    if not name or not message:
        return jsonify({'error': '姓名和咨询内容为必填项'}), 400
    contact = Contact(name=name, phone=phone, email=email, message=message)
    db.session.add(contact)
    db.session.commit()
    return jsonify({'message': '提交成功，我们会尽快与您联系！'}), 201

@api_bp.route('/cases', methods=['GET'])
def get_cases():
    cases = Case.query.order_by(Case.created_at.desc()).all()
    return jsonify([{
        'id': c.id, 'title': c.title, 'summary': c.summary,
        'content': c.content, 'category': c.category, 'image': c.image,
        'created_at': c.created_at.isoformat() if c.created_at else None
    } for c in cases])

@api_bp.route('/cases/<int:case_id>', methods=['GET'])
def get_case(case_id):
    case = db.session.get(Case, case_id)
    if not case:
        return jsonify({'error': '案例不存在'}), 404
    return jsonify({
        'id': case.id, 'title': case.title, 'summary': case.summary,
        'content': case.content, 'category': case.category, 'image': case.image,
        'created_at': case.created_at.isoformat() if case.created_at else None
    })

@api_bp.route('/blogs', methods=['GET'])
def get_blogs():
    blogs = Blog.query.order_by(Blog.created_at.desc()).all()
    return jsonify([{
        'id': b.id, 'title': b.title, 'summary': b.summary,
        'content': b.content,
        'created_at': b.created_at.isoformat() if b.created_at else None
    } for b in blogs])

@api_bp.route('/blogs/<int:blog_id>', methods=['GET'])
def get_blog(blog_id):
    blog = db.session.get(Blog, blog_id)
    if not blog:
        return jsonify({'error': '文章不存在'}), 404
    return jsonify({
        'id': blog.id, 'title': blog.title, 'summary': blog.summary,
        'content': blog.content,
        'created_at': blog.created_at.isoformat() if blog.created_at else None
    })
