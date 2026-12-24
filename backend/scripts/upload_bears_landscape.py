import cloudinary
import cloudinary.uploader
import sys

cloudinary.config(
    cloud_name='iapvifxk',
    api_key='992349835339633',
    api_secret='ZZdaPXAMuBIo_lpICTfL63H_7jM',
    secure=True
)

result = cloudinary.uploader.upload(
    r'C:\Users\katka\Downloads\download (3).jpg',
    public_id='bears_login_landscape',
    folder='backgrounds',
    overwrite=True
)
sys.stdout.write('URL: ' + result['secure_url'] + '\n')
sys.stdout.flush()
