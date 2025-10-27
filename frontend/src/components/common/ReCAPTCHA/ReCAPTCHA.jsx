// frontend/src/components/common/ReCaptcha.jsx
import React, { useEffect, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import './ReCaptcha.css';

const ReCaptcha = forwardRef(({ onVerify, siteKey, theme = 'light', size = 'normal' }, ref) => {
  const recaptchaRef = useRef(null);
  const widgetId = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [status, setStatus] = useState('idle');
  const hasRendered = useRef(false); 

  const reset = () => {
    if (widgetId.current !== null && window.grecaptcha && window.grecaptcha.reset) {
      try {
        window.grecaptcha.reset(widgetId.current);
        console.log('reCAPTCHA reset');
        onVerify(null);
      } catch (e) {
        console.error('Error resetting reCAPTCHA:', e);
      }
    }
  };

  useImperativeHandle(ref, () => ({
    reset
  }));

  useEffect(() => {
    if (hasRendered.current) {
      return;
    }

    if (!siteKey || siteKey.trim() === '') {
      console.warn('No reCAPTCHA site key provided');
      setLoadError(true);
      setStatus('error');
      return;
    }

    const renderRecaptcha = () => {
      if (!window.grecaptcha || typeof window.grecaptcha.render !== 'function') {
        console.error('grecaptcha.render is not available');
        setLoadError(true);
        setStatus('error');
        return;
      }

      if (!recaptchaRef.current) {
        console.error('reCAPTCHA container not found');
        return;
      }

      if (widgetId.current !== null) {
        console.log('Resetting existing reCAPTCHA widget');
        reset();
        return;
      }

      try {
        if (!widgetId.current) {
          recaptchaRef.current.innerHTML = '';
        }

        widgetId.current = window.grecaptcha.render(recaptchaRef.current, {
          sitekey: siteKey,
          theme: theme,
          size: size,
          callback: (token) => {
            console.log('reCAPTCHA verified successfully');
            onVerify(token);
          },
          'expired-callback': () => {
            console.log('reCAPTCHA expired');
            onVerify(null);
          },
          'error-callback': () => {
            console.log('reCAPTCHA error');
            onVerify(null);
          }
        });
        
        hasRendered.current = true;
        console.log('reCAPTCHA widget rendered successfully with ID:', widgetId.current);
      } catch (error) {
        console.error('Error rendering reCAPTCHA:', error);
        

        if (error.message && error.message.includes('already been rendered')) {
          console.log('reCAPTCHA already rendered, resetting...');
          hasRendered.current = true;
          if (widgetId.current !== null) {
            reset();
          }
        } else {
          setLoadError(true);
          setStatus('error');
        }
      }
    };


    if (window.grecaptcha && window.grecaptcha.render) {
      setIsLoaded(true);
      setStatus('loaded');

      const timer = setTimeout(() => {
        if (!hasRendered.current) {
          renderRecaptcha();
        }
      }, 100);
      
      return () => clearTimeout(timer);
    }

    if (window.recaptchaLoading) {
      setStatus('loading');
      const checkInterval = setInterval(() => {
        if (window.grecaptcha && window.grecaptcha.render && !hasRendered.current) {
          clearInterval(checkInterval);
          setIsLoaded(true);
          setStatus('loaded');
          setTimeout(() => renderRecaptcha(), 100);
        }
      }, 100);
      
      return () => clearInterval(checkInterval);
    }

    const loadRecaptcha = () => {
      setStatus('loading');
      window.recaptchaLoading = true;
      
      const script = document.createElement('script');
      script.src = `https://www.google.com/recaptcha/api.js?render=explicit`;
      script.async = true;
      script.defer = true;
      
      script.onload = () => {
        console.log('reCAPTCHA script loaded successfully');
        window.recaptchaLoading = false;
        setIsLoaded(true);
        setStatus('loaded');
        
        setTimeout(() => {
          if (!hasRendered.current) {
            renderRecaptcha();
          }
        }, 300);
      };
      
      script.onerror = (error) => {
        console.error('Failed to load reCAPTCHA script:', error);
        window.recaptchaLoading = false;
        setLoadError(true);
        setStatus('error');
      };
      
      document.head.appendChild(script);
    };

    loadRecaptcha();

    return () => {
      hasRendered.current = false;
      
    };
  }, [siteKey, theme, size, onVerify]);

  if (!siteKey || siteKey.trim() === '') {
    return (
      <div className="recaptcha-container warning">
        <div className="recaptcha-warning-message">
          reCAPTCHA is not configured. Please check your site key.
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="recaptcha-container error">
        <div className="recaptcha-error-message">
          Failed to load reCAPTCHA. Please refresh the page.
        </div>
      </div>
    );
  }

  return (
    <div className="recaptcha-container">
      {status === 'loading' && (
        <div className="recaptcha-loading">
          Loading reCAPTCHA...
        </div>
      )}
      
      <div 
        ref={recaptchaRef} 
        className={`recaptcha-widget ${status === 'loaded' ? 'loaded' : 'loading'}`}
        key={`recaptcha-${siteKey}-${theme}-${size}`} 
      />
      
      <div className="recaptcha-note">
        This site is protected by reCAPTCHA and the Google
        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer"> Privacy Policy</a> and
        <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer"> Terms of Service</a> apply.
      </div>
    </div>
  );
});

ReCaptcha.displayName = 'ReCaptcha';

export default ReCaptcha;