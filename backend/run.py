import os
from dotenv import load_dotenv

load_dotenv()

from app import create_app
from app.extensions import db
from flask import send_from_directory
import os

app = create_app()

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)