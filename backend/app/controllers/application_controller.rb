class ApplicationController < ActionController::API
  private

  # Cognito の JWT トークンからユーザー ID を取得
  # トークンがない場合は X-User-Id ヘッダーにフォールバック（開発用）
  def current_user_id
    token = request.headers['Authorization']&.sub(/^Bearer /, '')
    if token
      payload = CognitoAuthenticator.new.verify(token)
      payload&.dig('sub')
    else
      request.headers['X-User-Id'] || 'anonymous'
    end
  end

  # 認証を必須にするフィルタ
  def require_authentication!
    unless current_user_id && current_user_id != 'anonymous'
      render json: { error: 'Unauthorized' }, status: :unauthorized
    end
  end
end
