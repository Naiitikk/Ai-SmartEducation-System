output "api_url" {
  value       = aws_apigatewayv2_api.http_api.api_endpoint
  description = "HTTP API endpoint (API Gateway v2)"
}

output "s3_media_bucket" {
  value       = aws_s3_bucket.media.bucket
  description = "S3 bucket for media/content"
}

output "dynamodb_sessions_table" {
  value = aws_dynamodb_table.sessions.name
}

output "cognito_user_pool_id" {
  value = aws_cognito_user_pool.user_pool.id
}

output "ecs_cluster_name" {
  value = aws_ecs_cluster.main.name
}

output "aurora_endpoint" {
  value       = length(aws_rds_cluster.aurora) > 0 ? aws_rds_cluster.aurora[0].endpoint : ""
  description = "Aurora writer endpoint (if created)"
}

output "opensearch_endpoint" {
  value       = length(aws_opensearch_domain.os) > 0 ? aws_opensearch_domain.os[0].endpoint : ""
  description = "OpenSearch endpoint (if created)"
}

output "frontend_bucket" {
  value       = aws_s3_bucket.frontend.bucket
  description = "S3 bucket for frontend static hosting"
}

output "frontend_website_url" {
  value       = aws_cloudfront_distribution.cdn.domain_name
  description = "Frontend website URL (CloudFront domain)"
}

output "cloudfront_id" {
  value       = aws_cloudfront_distribution.cdn.id
  description = "CloudFront distribution id"
}

output "cloudfront_domain" {
  value       = aws_cloudfront_distribution.cdn.domain_name
  description = "CloudFront domain name"
}
