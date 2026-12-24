import cloudinary
import cloudinary.uploader

cloudinary.config(
    cloud_name='iapvifxk',
    api_key='992349835339633',
    api_secret='ZZdaPXAMuBIo_lpICTfL63H_7jM',
    secure=True
)

img_path = r'D:\kiro-temp\saniya_girl.png'

result = cloudinary.uploader.upload(
    img_path,
    public_id='saniya_character',
    folder='landing',
    overwrite=True
)
import sys
sys.stdout.write('SUCCESS\n')
sys.stdout.write('URL: ' + result['secure_url'] + '\n')
sys.stdout.flush()
