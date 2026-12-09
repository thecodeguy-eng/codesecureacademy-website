"""
Django settings for csa_platform project (Code Secure Academy).
"""

from pathlib import Path

import dj_database_url
from decouple import Csv, config

BASE_DIR = Path(__file__).resolve().parent.parent

# --------------------------------------------------------------------------
# Core / security
# --------------------------------------------------------------------------

SECRET_KEY = config("SECRET_KEY", default="django-insecure-dev-only-change-me")
DEBUG = config("DEBUG", default=False, cast=bool)
# DEBUG = True

ALLOWED_HOSTS = config(
    "ALLOWED_HOSTS",
    default="localhost,127.0.0.1",
    cast=Csv()
)

if not DEBUG:
    render_hostname = config("RENDER_EXTERNAL_HOSTNAME", default="")
    if render_hostname:
        ALLOWED_HOSTS.append(render_hostname)

CSRF_TRUSTED_ORIGINS = config(
    "CSRF_TRUSTED_ORIGINS",
    default="https://codesecureacademy.com,https://www.codesecureacademy.com",
    cast=Csv(),
)

SITE_ID = 1

# --------------------------------------------------------------------------
# Error alerting — Django emails ADMINS on any unhandled 500 automatically
# (built-in, was just never wired up since ADMINS was empty). LOGGING below
# extends the same mechanism to the app's own logger.error/.exception/
# .warning calls, e.g. apps.accounts.adapters swallowing a failed account
# email — those never surface as a request error, so without this they
# went nowhere. Only active when DEBUG=False (production).
# --------------------------------------------------------------------------

ADMINS = [("Ibeawuchi", config("ADMIN_ALERT_EMAIL", default="ichukwugozirim@gmail.com"))]
MANAGERS = ADMINS
SERVER_EMAIL = config("SERVER_EMAIL", default="Code Secure Academy Alerts <info@codesecureacademy.com>")

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "filters": {
        "require_debug_false": {"()": "django.utils.log.RequireDebugFalse"},
    },
    "handlers": {
        "console": {
            "level": "INFO",
            "class": "logging.StreamHandler",
        },
        "mail_admins": {
            "level": "ERROR",
            "filters": ["require_debug_false"],
            "class": "django.utils.log.AdminEmailHandler",
        },
    },
    "loggers": {
        "django": {
            "handlers": ["console", "mail_admins"],
            "level": "INFO",
        },
        # Every apps.<name> logger (logging.getLogger(__name__) inside any
        # apps/ module) inherits this — one place to wire alerting for the
        # whole codebase rather than per-app.
        "apps": {
            "handlers": ["console", "mail_admins"],
            "level": "WARNING",
            "propagate": False,
        },
    },
}

# --------------------------------------------------------------------------
# Applications
# --------------------------------------------------------------------------

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.sites",
    "django.contrib.sitemaps",
    # Media storage
   "django.contrib.staticfiles",
    "cloudinary_storage",
    "cloudinary",
    # Auth
    "allauth",
    "allauth.account",
    "allauth.socialaccount",
    "allauth.socialaccount.providers.google",
    # CSA apps
    "apps.accounts",
    "apps.core",
    "apps.cohorts",
    "apps.payments",
    "apps.whatsapp",
    "apps.reviews",
    "apps.marketplace",
    "apps.tutorials",
    "apps.courses",
    "apps.referrals",
    "apps.instructors",
    "apps.analytics",
    "apps.lessons",
    "apps.blog",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "allauth.account.middleware.AccountMiddleware",
    "apps.core.middleware.ReminderCampaignFallbackMiddleware",
]

ROOT_URLCONF = "csa_platform.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
                "apps.core.context_processors.site_settings",
            ],
        },
    },
]

WSGI_APPLICATION = "csa_platform.wsgi.application"

# --------------------------------------------------------------------------
# Database
# --------------------------------------------------------------------------

DATABASES = {
    "default": dj_database_url.parse(
        config("DATABASE_URL", default=f"sqlite:///{BASE_DIR / 'db.sqlite3'}"),
        conn_max_age=600,
        ssl_require=config("DB_SSL_REQUIRE", default=True, cast=bool),
    )
}


# --------------------------------------------------------------------------
# Auth
# --------------------------------------------------------------------------

AUTH_USER_MODEL = "accounts.User"

AUTHENTICATION_BACKENDS = [
    "django.contrib.auth.backends.ModelBackend",
    "allauth.account.auth_backends.AuthenticationBackend",
]

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator", "OPTIONS": {"min_length": 8}},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LOGIN_URL = "account_login"
LOGIN_REDIRECT_URL = "dashboard"
LOGOUT_REDIRECT_URL = "home"

# django-allauth configuration: email verification required, email as the login identifier
ACCOUNT_LOGIN_METHODS = {"email"}
ACCOUNT_SIGNUP_FIELDS = ["email*", "password1*", "password2*"]
ACCOUNT_EMAIL_VERIFICATION = "mandatory"
ACCOUNT_UNIQUE_EMAIL = True
ACCOUNT_RATE_LIMITS = {
    "login_failed": "5/300s",
}
ACCOUNT_FORMS = {"signup": "apps.accounts.forms.CSASignupForm"}
ACCOUNT_ADAPTER = "apps.accounts.adapters.CSAAccountAdapter"
# Forces https in every link allauth emails out (confirmation, password reset),
# regardless of whether the request itself was correctly detected as secure —
# it otherwise falls back to request.is_secure(), which depends on trusting
# Render's proxy header (SECURE_PROXY_SSL_HEADER, only set when DEBUG=False).
ACCOUNT_DEFAULT_HTTP_PROTOCOL = "https"

# "Continue with Google" signs into the SAME account as normal email+password
# signup when the email matches (EMAIL_AUTHENTICATION), and remembers that
# link for next time (AUTO_CONNECT) — safe here since Google verifies the
# email itself. Password login keeps working untouched for anyone who never
# connects Google; the two are independent, not either/or.
SOCIALACCOUNT_PROVIDERS = {
    "google": {
        "APP": {
            "client_id": config("GOOGLE_OAUTH_CLIENT_ID", default=""),
            "secret": config("GOOGLE_OAUTH_CLIENT_SECRET", default=""),
            "key": "",
        },
        "SCOPE": ["profile", "email"],
    },
}
SOCIALACCOUNT_EMAIL_AUTHENTICATION = True
SOCIALACCOUNT_EMAIL_AUTHENTICATION_AUTO_CONNECT = True
SOCIALACCOUNT_AUTO_SIGNUP = True

# --------------------------------------------------------------------------
# Internationalization
# --------------------------------------------------------------------------

LANGUAGE_CODE = "en-us"
TIME_ZONE = "Africa/Lagos"
USE_I18N = True
USE_TZ = True


# --------------------------------------------------------------------------
# Static & media
# --------------------------------------------------------------------------

STATIC_URL = "/static/"
STATICFILES_DIRS = [BASE_DIR / "static"] 
STATIC_ROOT = BASE_DIR / "staticfiles"

STORAGES = {
    "default": {
        "BACKEND": "cloudinary_storage.storage.MediaCloudinaryStorage",
    },
    "staticfiles": {
        "BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage",
    },
}

CLOUDINARY_STORAGE = {
    "CLOUD_NAME": config("CLOUDINARY_CLOUD_NAME", default=""),
    "API_KEY": config("CLOUDINARY_API_KEY", default=""),
    "API_SECRET": config("CLOUDINARY_API_SECRET", default=""),
}

MEDIA_URL = "/media/"

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# --------------------------------------------------------------------------
# Email (used for verification links + payment/WhatsApp notifications)
# --------------------------------------------------------------------------

EMAIL_BACKEND = config(
    "EMAIL_BACKEND",
    default="django.core.mail.backends.console.EmailBackend",
)
EMAIL_HOST = config("EMAIL_HOST", default="smtp-relay.brevo.com")
EMAIL_PORT = config("EMAIL_PORT", default=587, cast=int)
EMAIL_USE_TLS = config("EMAIL_USE_TLS", default=True, cast=bool)
EMAIL_HOST_USER = config("EMAIL_HOST_USER", default="")
EMAIL_HOST_PASSWORD = config("EMAIL_HOST_PASSWORD", default="")
DEFAULT_FROM_EMAIL = config("DEFAULT_FROM_EMAIL", default="Code Secure Academy <no-reply@codesecureacademy.com>")
# Used to build absolute URLs (e.g. in emails) from contexts with no request
# object available, like a Paystack webhook or a model method.
SITE_URL = config("SITE_URL", default="https://www.codesecureacademy.com")
# Used by apps.core.email_backend.BrevoAPIEmailBackend — sends over Brevo's
# HTTPS REST API instead of SMTP. This is a different credential than
# EMAIL_HOST_PASSWORD above (Brevo dashboard -> SMTP & API -> API Keys tab,
# not the SMTP tab), only needed when EMAIL_BACKEND is set to that class.
BREVO_API_KEY = config("BREVO_API_KEY", default="")

# --------------------------------------------------------------------------
# Paystack
# --------------------------------------------------------------------------

PAYSTACK_PUBLIC_KEY = config("PAYSTACK_PUBLIC_KEY", default="pk_test_placeholder")
PAYSTACK_SECRET_KEY = config("PAYSTACK_SECRET_KEY", default="sk_test_placeholder")
PAYSTACK_BASE_URL = "https://api.paystack.co"

# Minutes a seat/order stays "held" while payment is in flight before cleanup considers it expired
SEAT_HOLD_MINUTES = config("SEAT_HOLD_MINUTES", default=5, cast=int)
# Extra minutes granted if Paystack reports the transaction as still "pending" (e.g. a bank transfer) at expiry
SEAT_HOLD_GRACE_MINUTES = config("SEAT_HOLD_GRACE_MINUTES", default=3, cast=int)
# Shared-secret token required to call /internal/release-expired-holds/ (hit by the external cron pinger)
INTERNAL_TASK_TOKEN = config("INTERNAL_TASK_TOKEN", default="dev-only-change-me")

# Marketplace commission split
MARKETPLACE_CSA_SPLIT_PERCENT = config("MARKETPLACE_CSA_SPLIT_PERCENT", default=10, cast=int)

# Course sales: percent of the sale a tutor is paid out (the rest is CSA's cut). Kept
# separate from MARKETPLACE_CSA_SPLIT_PERCENT so the two can be tuned independently.
COURSE_TUTOR_PAYOUT_PERCENT = config("COURSE_TUTOR_PAYOUT_PERCENT", default=90, cast=int)
# Hours a Payout sits as "pending" before the automatic sweep (release_pending_payouts,
# hit by the same external cron pinger as release_expired_holds) will release it — a short
# safety window to catch a refund/dispute before money actually leaves the platform.
PAYOUT_HOLD_HOURS = config("PAYOUT_HOLD_HOURS", default=48, cast=int)

# --------------------------------------------------------------------------
# Social links (used in templates)
# --------------------------------------------------------------------------

INSTAGRAM_URL = config("INSTAGRAM_URL", default="https://www.instagram.com/codesecuracademy")
FACEBOOK_URL = config("FACEBOOK_URL", default="https://www.facebook.com/share/1DVbyQE8Bo/")
X_URL = config("X_URL", default="https://x.com/CodeSecureAcad")
WHATSAPP_CONTACT_NUMBER = config("WHATSAPP_CONTACT_NUMBER", default="2348158983927")
# The public "chat with us" touchpoints (nav FAB, contact page) link here —
# a broadcast channel, not a direct wa.me chat to WHATSAPP_CONTACT_NUMBER.
WHATSAPP_CHANNEL_URL = config("WHATSAPP_CHANNEL_URL", default="https://whatsapp.com/channel/0029Vai0H6fKGGGO6i7aso29")

if not DEBUG:
    SECURE_SSL_REDIRECT = config("SECURE_SSL_REDIRECT", default=True, cast=bool)
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
