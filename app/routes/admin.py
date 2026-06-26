from flask import Blueprint, render_template, request, redirect, url_for, flash
from flask_login import login_required, current_user
from app.models import db, Contact, Case, Blog

admin_bp = Blueprint('admin', __name__, url_prefix='/admin')

@admin_bp.route('/')
@login_required
def dashboard():
    contact_count = Contact.query.count()
    unread_count = Contact.query.filter_by(is_read=False).count()
    case_count = Case.query.count()
    blog_count = Blog.query.count()
    recent_contacts = Contact.query.order_by(Contact.created_at.desc()).limit(5).all()
    return render_template('admin/dashboard.html',
        contact_count=contact_count, unread_count=unread_count,
        case_count=case_count, blog_count=blog_count,
        recent_contacts=recent_contacts)

@admin_bp.route('/contacts')
@login_required
def contacts():
    page = request.args.get('page', 1, type=int)
    pagination = Contact.query.order_by(Contact.created_at.desc()).paginate(page=page, per_page=20)
    return render_template('admin/contacts.html', pagination=pagination)

@admin_bp.route('/contacts/<int:contact_id>/toggle-read')
@login_required
def toggle_read(contact_id):
    contact = db.session.get(Contact, contact_id)
    if contact:
        contact.is_read = not contact.is_read
        db.session.commit()
    return redirect(url_for('admin.contacts'))

@admin_bp.route('/cases')
@login_required
def cases():
    all_cases = Case.query.order_by(Case.created_at.desc()).all()
    return render_template('admin/cases.html', cases=all_cases)

@admin_bp.route('/cases/new', methods=['GET', 'POST'])
@login_required
def case_new():
    if request.method == 'POST':
        case = Case(
            title=request.form.get('title', '').strip(),
            summary=request.form.get('summary', '').strip(),
            content=request.form.get('content', '').strip(),
            category=request.form.get('category', '').strip(),
            image=request.form.get('image', '').strip()
        )
        db.session.add(case)
        db.session.commit()
        flash('案例创建成功', 'success')
        return redirect(url_for('admin.cases'))
    return render_template('admin/case_form.html', case=None)

@admin_bp.route('/cases/<int:case_id>/edit', methods=['GET', 'POST'])
@login_required
def case_edit(case_id):
    case = db.session.get(Case, case_id)
    if not case:
        flash('案例不存在', 'danger')
        return redirect(url_for('admin.cases'))
    if request.method == 'POST':
        case.title = request.form.get('title', '').strip()
        case.summary = request.form.get('summary', '').strip()
        case.content = request.form.get('content', '').strip()
        case.category = request.form.get('category', '').strip()
        case.image = request.form.get('image', '').strip()
        db.session.commit()
        flash('案例更新成功', 'success')
        return redirect(url_for('admin.cases'))
    return render_template('admin/case_form.html', case=case)

@admin_bp.route('/cases/<int:case_id>/delete', methods=['POST'])
@login_required
def case_delete(case_id):
    case = db.session.get(Case, case_id)
    if case:
        db.session.delete(case)
        db.session.commit()
        flash('案例已删除', 'success')
    return redirect(url_for('admin.cases'))

@admin_bp.route('/blogs')
@login_required
def blogs():
    all_blogs = Blog.query.order_by(Blog.created_at.desc()).all()
    return render_template('admin/blogs.html', blogs=all_blogs)

@admin_bp.route('/blogs/new', methods=['GET', 'POST'])
@login_required
def blog_new():
    if request.method == 'POST':
        blog = Blog(
            title=request.form.get('title', '').strip(),
            summary=request.form.get('summary', '').strip(),
            content=request.form.get('content', '').strip()
        )
        db.session.add(blog)
        db.session.commit()
        flash('文章创建成功', 'success')
        return redirect(url_for('admin.blogs'))
    return render_template('admin/blog_form.html', blog=None)

@admin_bp.route('/blogs/<int:blog_id>/edit', methods=['GET', 'POST'])
@login_required
def blog_edit(blog_id):
    blog = db.session.get(Blog, blog_id)
    if not blog:
        flash('文章不存在', 'danger')
        return redirect(url_for('admin.blogs'))
    if request.method == 'POST':
        blog.title = request.form.get('title', '').strip()
        blog.summary = request.form.get('summary', '').strip()
        blog.content = request.form.get('content', '').strip()
        db.session.commit()
        flash('文章更新成功', 'success')
        return redirect(url_for('admin.blogs'))
    return render_template('admin/blog_form.html', blog=blog)

@admin_bp.route('/blogs/<int:blog_id>/delete', methods=['POST'])
@login_required
def blog_delete(blog_id):
    blog = db.session.get(Blog, blog_id)
    if blog:
        db.session.delete(blog)
        db.session.commit()
        flash('文章已删除', 'success')
    return redirect(url_for('admin.blogs'))
