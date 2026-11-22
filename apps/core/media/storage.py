import uuid
from django.conf import settings

def generate_presigned_upload(file_name: str, file_type: str) -> dict:
    ext = file_name.split(".")[-1] if "." in file_name else "jpg"
    unique_key = f"products/{uuid.uuid4().hex}.{ext}"

    r2_account_id = getattr(settings, 'R2_ACCOUNT_ID', '')
    r2_access_key = getattr(settings, 'R2_ACCESS_KEY_ID', '')
    r2_secret_key = getattr(settings, 'R2_SECRET_ACCESS_KEY', '')
    r2_bucket = getattr(settings, 'R2_BUCKET_NAME', 'buyit-media')
    r2_public_url = getattr(settings, 'R2_PUBLIC_URL', '').rstrip('/')

    if r2_account_id and r2_access_key and r2_secret_key:
        try:
            import boto3
            s3_client = boto3.client(
                's3',
                endpoint_url=f"https://{r2_account_id}.r2.cloudflarestorage.com",
                aws_access_key_id=r2_access_key,
                aws_secret_access_key=r2_secret_key,
                region_name="auto"
            )
            presigned_post = s3_client.generate_presigned_post(
                Bucket=r2_bucket,
                Key=unique_key,
                Fields={"Content-Type": file_type},
                Conditions=[{"Content-Type": file_type}],
                ExpiresIn=3600
            )
            public_file_url = f"{r2_public_url}/{unique_key}" if r2_public_url else f"{presigned_post['url']}/{unique_key}"
            return {
                "url": presigned_post["url"],
                "fields": presigned_post["fields"],
                "public_url": public_file_url
            }
        except Exception:
            pass

    # Local fallback
    public_file_url = f"{r2_public_url}/{unique_key}" if r2_public_url else f"/media/{unique_key}"
    return {
        "url": "/api/v1/media/upload/",
        "fields": {"key": unique_key, "Content-Type": file_type},
        "public_url": public_file_url
    }
