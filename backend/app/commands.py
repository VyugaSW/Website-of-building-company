import click
from flask.cli import with_appcontext
from .extensions import db
from .models.user import User

@click.command('create-super-admin')
@click.option('--username', prompt=True)
@click.option('--email', prompt=True)
@click.option('--password', prompt=True)
@with_appcontext
def create_super_admin(username, email, password):
    """Create a super admin user"""
    if User.query.filter_by(username=username).first():
        click.echo(f"User {username} already exists!")
        return

    if User.query.filter_by(email=email).first():
        click.echo(f"Email {email} already exists!")
        return

    user = User(
        username=username,
        email=email,
        is_super_admin=True,
        is_active=True,
        email_confirmed=True
    )
    user.set_password(password)
    
    db.session.add(user)
    db.session.commit()
    
    click.echo(f"Super admin {username} created successfully!")
