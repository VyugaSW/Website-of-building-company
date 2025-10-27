import requests
from flask import current_app, request
import logging

def verify_recaptcha(recaptcha_response):
    if not current_app.config.get('RECAPTCHA_ENABLED', False):
        logging.info("reCAPTCHA is disabled, skipping verification")
        return True  # In development it cant be off
        
    if not recaptcha_response:
        logging.warning("No reCAPTCHA response provided")
        return False
        
    try:
        data = {
            'secret': current_app.config.get('RECAPTCHA_SECRET_KEY', ''),
            'response': recaptcha_response,
            'remoteip': request.remote_addr
        }
        
        response = requests.post(
            current_app.config.get('RECAPTCHA_VERIFY_URL', 'https://www.google.com/recaptcha/api/siteverify'),
            data=data,
            timeout=10
        )
        result = response.json()
        
        logging.info(f"reCAPTCHA verification result: {result}")
        
        # for reCAPTCHA v2 check success
        return result.get('success', False)
        
    except requests.exceptions.RequestException as e:
        logging.error(f"reCAPTCHA verification failed: {e}")
        return False

def get_recaptcha_site_key():
    return current_app.config.get('RECAPTCHA_SITE_KEY', '')