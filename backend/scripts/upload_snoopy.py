import cloudinary, cloudinary.uploader, sys

cloudinary.config(
    cloud_name='iapvifxk',
    api_key='992349835339633',
    api_secret='ZZdaPXAMuBIo_lpICTfL63H_7jM',
    secure=True
)

result = cloudinary.uploader.upload(
    r'C:\Users\katka\Downloads\download (5).jpg',
    public_id='snoopy_letterhead',
    folder='assets',
    overwrite=True
)
sys.stdout.write('URL: ' + result['secure_url'] + '\n')
sys.stdout.write('Width: ' + str(result['width']) + '\n')
sys.stdout.write('Height: ' + str(result['height']) + '\n')
sys.stdout.flush()
