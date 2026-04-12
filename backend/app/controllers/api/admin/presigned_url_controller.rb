class Api::Admin::PresignedUrlController < ApplicationController
  # GET /api/admin/presigned_url?filename=xxx.jpg
  def show
    filename = "products/#{SecureRandom.uuid}_#{params[:filename]}"
    bucket = ENV.fetch('S3_BUCKET', 'ec-site-product-images')
    region = ENV.fetch('AWS_REGION', 'ap-northeast-1')

    signer = Aws::S3::Presigner.new
    url = signer.presigned_url(:put_object,
      bucket: bucket,
      key: filename,
      expires_in: 300, # 5分間有効
      content_type: params[:content_type] || 'image/jpeg'
    )

    render json: {
      upload_url: url,
      image_url: "https://#{bucket}.s3.#{region}.amazonaws.com/#{filename}",
    }
  end
end
