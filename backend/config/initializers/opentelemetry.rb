# OpenTelemetry 自動計装の設定
# Rack, Rails, ActiveRecord, Net::HTTP 等を自動でトレースする

require "opentelemetry/sdk"
require "opentelemetry/exporter/otlp"
require "opentelemetry/instrumentation/all"

OpenTelemetry::SDK.configure do |c|
  c.service_name = "ec-site-backend"
  c.use_all # 利用可能な全ての自動計装を有効化
end
