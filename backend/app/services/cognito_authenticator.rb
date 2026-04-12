require 'jwt'
require 'net/http'
require 'json'

class CognitoAuthenticator
  def initialize
    @region = ENV.fetch('AWS_REGION', 'ap-northeast-1')
    @user_pool_id = ENV.fetch('COGNITO_USER_POOL_ID')
    @client_id = ENV.fetch('COGNITO_CLIENT_ID')
  end

  # JWT トークンを検証してユーザー情報を返す
  def verify(token)
    decoded = JWT.decode(token, nil, true, {
      algorithms: ['RS256'],
      iss: issuer,
      verify_iss: true,
      aud: @client_id,
      verify_aud: true,
      jwks: jwks,
    })
    decoded.first # payload を返す
  rescue JWT::DecodeError => e
    Rails.logger.warn "JWT verification failed: #{e.message}"
    nil
  end

  private

  def issuer
    "https://cognito-idp.#{@region}.amazonaws.com/#{@user_pool_id}"
  end

  # Cognito の公開鍵を取得（キャッシュ付き）
  def jwks
    @jwks ||= begin
      uri = URI("#{issuer}/.well-known/jwks.json")
      response = Net::HTTP.get(uri)
      JSON.parse(response)
    end
  end
end
