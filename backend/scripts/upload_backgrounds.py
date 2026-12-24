import cloudinary
import cloudinary.uploader
import sys

cloudinary.config(
    cloud_name='iapvifxk',
    api_key='992349835339633',
    api_secret='ZZdaPXAMuBIo_lpICTfL63H_7jM',
    secure=True
)

files = {
    'bg_green_stripe': r'C:\Users\katka\Downloads\bg_green_stripe.png.jpg',
    'bg_pink_torn': r'C:\Users\katka\Downloads\bg_pink_torn.png.jpg',
    'bg_green_gingham': r'C:\Users\katka\Downloads\bg_green_gingham.png.jpg',
    'bears_login': r'C:\Users\katka\Downloads\Cozy Bear Cave Login Screen _ Cute UI Inspiration.jpg',
    'photobooth': r'C:\Users\katka\Downloads\One for the Photo Booth lovers and the junk\u2026.jpg',
}

urls = {}
for name, path in files.items():
    try:
        result = cloudinary.uploader.upload(path, public_id=name, folder='backgrounds', overwrite=True)
        urls[name] = result['secure_url']
        sys.stdout.write(f'OK {name}: {result["secure_url"]}\n')
        sys.stdout.flush()
    except Exception as e:
        sys.stdout.write(f'FAIL {name}: {e}\n')
        sys.stdout.flush()
