Rails.application.config.middleware.insert_before 0, Rack::Cors do
  allow do
    origins(
      "http://localhost:5173",
      *ENV.fetch("ALLOWED_ORIGINS", "").split(",")
    )

    resource "*",
      headers: :any,
      methods: [:get, :post, :put, :patch, :delete, :options, :head],
      expose: ["traceparent", "tracestate"]
  end
end
