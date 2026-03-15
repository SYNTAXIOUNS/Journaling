import React, { useEffect, useState } from 'react';
import { GoogleReCaptchaProvider, useGoogleReCaptcha } from 'react-google-recaptcha-v3';

/**
 * ReCaptcha Component Wrapper
 * Provides reCAPTCHA v3 protection for admin login
 */

const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY || '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI'; // Test key

export const ReCaptchaProvider = ({ children }) => {
    return (
        <GoogleReCaptchaProvider reCaptchaKey={RECAPTCHA_SITE_KEY}>
            {children}
        </GoogleReCaptchaProvider>
    );
};

/**
 * Hook to execute reCAPTCHA
 * @param {string} action - Action name for reCAPTCHA
 * @returns {Function} executeRecaptcha function
 */
export const useRecaptcha = () => {
    const { executeRecaptcha } = useGoogleReCaptcha();
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        if (executeRecaptcha) {
            setIsReady(true);
        }
    }, [executeRecaptcha]);

    const execute = async (action = 'admin_login') => {
        if (!executeRecaptcha) {
            console.warn('reCAPTCHA not ready');
            return null;
        }

        try {
            const token = await executeRecaptcha(action);
            return token;
        } catch (error) {
            console.error('reCAPTCHA execution failed:', error);
            return null;
        }
    };

    return { execute, isReady };
};

export default ReCaptchaProvider;
