
import os
import cloudinary
from urllib.parse import urlparse, unquote
from dotenv import load_dotenv

load_dotenv(override=True)

cloudinary_url = os.getenv("CLOUDINARY_URL")

if not cloudinary_url:
    raise ValueError("CLOUDINARY_URL is missing from .env")

parsed_url = urlparse(cloudinary_url)

cloudinary.config(
    cloud_name=parsed_url.hostname,
    api_key=unquote(parsed_url.username or ""),
    api_secret=unquote(parsed_url.password or ""),
    secure=True
)

if not cloudinary.config().cloud_name:
    raise ValueError("Cloudinary configuration failed")

print("Cloudinary configured successfully!")
