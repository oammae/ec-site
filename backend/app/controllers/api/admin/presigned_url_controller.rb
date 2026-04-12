class Api::Admin::PresignedUrlController < ApplicationController
  # GET /api/admin/presigned_url?filename=xxx.jpg
  def show
    filename = "products/#{SecureRandom.uuid}_#{params[:filename]}"
    bucket = ENV.fetch('S3_BUCKET', 'ec-site-product-images')
    cloudfront_domain = ENV.fetch('CLOUDFRONT_DOMAIN')

    signer = Aws::S3::Presigner.new
    url = signer.presigned_url(:put_object,
      bucket: bucket,
      key: filename,
      expires_in: 300,
      content_type: params[:content_type] || 'image/jpeg'
    )

    render json: {
      upload_url: url,
      image_url: "https://#{cloudfront_domain}/#{filename}",
    }
  end
end
